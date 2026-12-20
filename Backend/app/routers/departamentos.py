from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.dependencias import get_db, usuario_actual                
from app.models.departamento import Departamento
from app.models.usuario import Usuario
from app.models.rol import Rol

router = APIRouter(prefix="/departamentos", tags=["departamentos"],
                   dependencies=[Depends(usuario_actual)])


class Datos_Departamento(BaseModel):
    nombre: str = Field(min_length=2, max_length=100)


class Salida_Departamento(BaseModel):
    id_departamento: int
    nombre: str
    activo: bool


def solo_admin(db: Session, usuario: Usuario):
    rol = db.get(Rol, usuario.id_rol)
    if not rol or rol.nombre != "administrador":
        raise HTTPException(403, "Solo el administrador puede modificar departamentos")


@router.get("", response_model=list[Salida_Departamento])
def listar_departamentos(db: Session = Depends(get_db)):
    return db.scalars(select(Departamento).order_by(Departamento.nombre)).all()


@router.post("", response_model=Salida_Departamento, status_code=201)
def crear_departamento(datos: Datos_Departamento, db: Session = Depends(get_db),
                       usuario: Usuario = Depends(usuario_actual)):
    solo_admin(db, usuario)
    dep = Departamento(nombre=datos.nombre.strip(), activo=True)
    db.add(dep)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "Ya existe un departamento con ese nombre")
    db.refresh(dep)
    return dep


@router.put("/{id_departamento}", response_model=Salida_Departamento)
def editar_departamento(id_departamento: int, datos: Datos_Departamento,
                        db: Session = Depends(get_db), usuario: Usuario = Depends(usuario_actual)):
    solo_admin(db, usuario)
    dep = db.get(Departamento, id_departamento)
    if not dep:
        raise HTTPException(404, "Departamento no encontrado")
    dep.nombre = datos.nombre.strip()
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "Ya existe un departamento con ese nombre")
    db.refresh(dep)
    return dep


@router.delete("/{id_departamento}", status_code=204)
def desactivar_departamento(id_departamento: int, db: Session = Depends(get_db),
                            usuario: Usuario = Depends(usuario_actual)):
    solo_admin(db, usuario)
    dep = db.get(Departamento, id_departamento)
    if not dep:
        raise HTTPException(404, "Departamento no encontrado")
    dep.activo = False
    db.commit()