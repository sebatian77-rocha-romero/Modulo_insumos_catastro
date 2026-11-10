from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.dependencias import get_db
from app.models.usuario import Usuario
from app.models.rol import Rol
from app.schemas.auth import LoginEntrada, TokenSalida
from app.seguridad import verificar_contrasena, crear_token
from app.dependencias import get_db, usuario_actual, require_roles

router = APIRouter(prefix="/auth", tags=["auth"])

@router.post("/login", response_model=TokenSalida)
def login(datos: LoginEntrada, db: Session = Depends(get_db)):
    usuario = db.scalar(select(Usuario).where(Usuario.correo == datos.correo))

    if not usuario or not usuario.activo or not verificar_contrasena(datos.contrasena, usuario.contrasena):
        raise HTTPException(status_code=401, detail="correo o contraseña incorrectos")

    rol= db.get(Rol, usuario.id_rol)

    token = crear_token(usuario.id_usuario, rol.nombre)
    return TokenSalida(access_token=token, nombre=usuario.nombre, rol=rol.nombre)

@router.get("/me")
def me(usuario: Usuario = Depends(usuario_actual)):
    return {"nombre": usuario.nombre, "correo": usuario.correo}

