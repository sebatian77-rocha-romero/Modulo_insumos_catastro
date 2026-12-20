from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.dependencias import get_db, usuario_actual
from app.seguridad import hashear_contrasena
from app.models.usuario import Usuario
from app.models.rol import Rol
from app.models.departamento import Departamento
from app.models.bitacora import Bitacora

router = APIRouter(tags=["usuarios"], dependencies=[Depends(usuario_actual)])


class Crear_Usuario(BaseModel):
    nombre: str = Field(min_length=2, max_length=100)
    p_apellido: str = Field(min_length=2, max_length=100)
    s_apellido: str | None = Field(default=None, max_length=100)
    correo: str = Field(min_length=5, max_length=100)
    contrasena: str = Field(min_length=8, max_length=100)
    id_rol: int
    id_departamento: int | None = None


class Editar_Usuario(BaseModel):
    nombre: str = Field(min_length=2, max_length=100)
    p_apellido: str = Field(min_length=2, max_length=100)
    s_apellido: str | None = Field(default=None, max_length=100)
    correo: str = Field(min_length=5, max_length=100)
    id_rol: int
    id_departamento: int | None = None


class Nueva_Contrasena(BaseModel):
    contrasena: str = Field(min_length=8, max_length=100)


class Salida_Usuario(BaseModel):
    id_usuario: int
    nombre: str
    p_apellido: str
    s_apellido: str | None = None
    correo: str
    id_rol: int
    rol: str
    id_departamento: int | None = None
    departamento: str | None = None
    activo: bool


class Salida_Rol(BaseModel):
    id_rol: int
    nombre: str
    descripcion: str | None = None


def solo_admin(db: Session, usuario: Usuario):
    rol = db.get(Rol, usuario.id_rol)
    if not rol or rol.nombre != "administrador":
        raise HTTPException(403, "Solo el administrador puede gestionar usuarios")


def validar_rol_departamento(db: Session, id_rol: int, id_departamento: int | None):
    rol = db.get(Rol, id_rol)
    if not rol or not rol.activo:
        raise HTTPException(400, "Rol inválido o inactivo")
    if id_departamento is not None:
        dep = db.get(Departamento, id_departamento)
        if not dep or not dep.activo:
            raise HTTPException(400, "Departamento inválido o inactivo")


def bitacora(db, usuario, request, accion, id_reg, anterior=None, nuevo=None):
    db.add(Bitacora(
        id_usuario=usuario.id_usuario, accion=accion, tabla_afectada="usuarios",
        id_registro_afectado=id_reg, valor_anterior=anterior, valor_nuevo=nuevo,
        ip_origen=request.client.host if request.client else "desconocida",
    ))


def fila_salida(u: Usuario, rol: str, dep: str | None) -> dict:
    return {
        "id_usuario": u.id_usuario, "nombre": u.nombre, "p_apellido": u.p_apellido,
        "s_apellido": u.s_apellido, "correo": u.correo, "id_rol": u.id_rol, "rol": rol,
        "id_departamento": u.id_departamento, "departamento": dep, "activo": u.activo,
    }


def usuario_completo(db: Session, id_usuario: int) -> dict:
    fila = db.execute(
        select(Usuario, Rol.nombre, Departamento.nombre)
        .join(Rol, Rol.id_rol == Usuario.id_rol)
        .outerjoin(Departamento, Departamento.id_departamento == Usuario.id_departamento)
        .where(Usuario.id_usuario == id_usuario)
    ).first()
    if not fila:
        raise HTTPException(404, "Usuario no encontrado")
    return fila_salida(*fila)


# ---------- roles (para los selects) ----------
@router.get("/roles", response_model=list[Salida_Rol])
def listar_roles(db: Session = Depends(get_db)):
    return db.scalars(select(Rol).where(Rol.activo.is_(True)).order_by(Rol.id_rol)).all()


# ---------- usuarios ----------
@router.get("/usuarios", response_model=list[Salida_Usuario])
def listar_usuarios(db: Session = Depends(get_db), usuario: Usuario = Depends(usuario_actual)):
    solo_admin(db, usuario)
    filas = db.execute(
        select(Usuario, Rol.nombre, Departamento.nombre)
        .join(Rol, Rol.id_rol == Usuario.id_rol)
        .outerjoin(Departamento, Departamento.id_departamento == Usuario.id_departamento)
        .order_by(Usuario.nombre, Usuario.p_apellido)
    ).all()
    return [fila_salida(u, r, d) for u, r, d in filas]


@router.post("/usuarios", response_model=Salida_Usuario, status_code=201)
def crear_usuario(datos: Crear_Usuario, request: Request, db: Session = Depends(get_db),
                  usuario: Usuario = Depends(usuario_actual)):
    solo_admin(db, usuario)
    validar_rol_departamento(db, datos.id_rol, datos.id_departamento)

    nuevo = Usuario(
        nombre=datos.nombre.strip(), p_apellido=datos.p_apellido.strip(),
        s_apellido=(datos.s_apellido or "").strip() or None,
        correo=datos.correo.strip().lower(), contrasena=hashear_contrasena(datos.contrasena),
        id_rol=datos.id_rol, id_departamento=datos.id_departamento, activo=True,
    )
    db.add(nuevo)
    try:
        db.flush()
        bitacora(db, usuario, request, "crear_usuario", nuevo.id_usuario,
                 nuevo={"correo": nuevo.correo, "id_rol": nuevo.id_rol})
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "Ya existe un usuario con ese correo")
    return usuario_completo(db, nuevo.id_usuario)


@router.put("/usuarios/{id_usuario}", response_model=Salida_Usuario)
def editar_usuario(id_usuario: int, datos: Editar_Usuario, request: Request,
                   db: Session = Depends(get_db), usuario: Usuario = Depends(usuario_actual)):
    solo_admin(db, usuario)
    u = db.get(Usuario, id_usuario)
    if not u:
        raise HTTPException(404, "Usuario no encontrado")
    validar_rol_departamento(db, datos.id_rol, datos.id_departamento)

    anterior = {"correo": u.correo, "id_rol": u.id_rol, "id_departamento": u.id_departamento}
    u.nombre = datos.nombre.strip()
    u.p_apellido = datos.p_apellido.strip()
    u.s_apellido = (datos.s_apellido or "").strip() or None
    u.correo = datos.correo.strip().lower()
    u.id_rol = datos.id_rol
    u.id_departamento = datos.id_departamento
    try:
        bitacora(db, usuario, request, "editar_usuario", u.id_usuario, anterior,
                 {"correo": u.correo, "id_rol": u.id_rol, "id_departamento": u.id_departamento})
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "Ya existe un usuario con ese correo")
    return usuario_completo(db, id_usuario)


@router.post("/usuarios/{id_usuario}/contrasena")
def cambiar_contrasena(id_usuario: int, datos: Nueva_Contrasena, request: Request,
                       db: Session = Depends(get_db), usuario: Usuario = Depends(usuario_actual)):
    solo_admin(db, usuario)
    u = db.get(Usuario, id_usuario)
    if not u:
        raise HTTPException(404, "Usuario no encontrado")
    u.contrasena = hashear_contrasena(datos.contrasena)
    bitacora(db, usuario, request, "cambiar_contrasena", u.id_usuario)   # nunca guardes la contraseña
    db.commit()
    return {"id_usuario": u.id_usuario, "contrasena_actualizada": True}


@router.post("/usuarios/{id_usuario}/activar")
def activar_usuario(id_usuario: int, request: Request, db: Session = Depends(get_db),
                    usuario: Usuario = Depends(usuario_actual)):
    solo_admin(db, usuario)
    u = db.get(Usuario, id_usuario)
    if not u:
        raise HTTPException(404, "Usuario no encontrado")
    u.activo = True
    bitacora(db, usuario, request, "activar_usuario", u.id_usuario, {"activo": False}, {"activo": True})
    db.commit()
    return {"id_usuario": u.id_usuario, "activo": True}


@router.delete("/usuarios/{id_usuario}", status_code=204)
def desactivar_usuario(id_usuario: int, request: Request, db: Session = Depends(get_db),
                       usuario: Usuario = Depends(usuario_actual)):
    solo_admin(db, usuario)
    if id_usuario == usuario.id_usuario:
        raise HTTPException(400, "No puedes desactivar tu propia cuenta")
    u = db.get(Usuario, id_usuario)
    if not u:
        raise HTTPException(404, "Usuario no encontrado")
    u.activo = False
    bitacora(db, usuario, request, "desactivar_usuario", u.id_usuario, {"activo": True}, {"activo": False})
    db.commit()