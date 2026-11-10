from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from app.models.usuario import Usuario
from app.seguridad import Leer_token
from app.database import SessionLocal
from app.models.rol import Rol


esquema_bearer = HTTPBearer()

def get_db() -> Session:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def usuario_actual(
    credenciales: HTTPAuthorizationCredentials = Depends(esquema_bearer),
    db: Session = Depends(get_db),) -> Usuario:
    token = credenciales.credentials
    datos = Leer_token(token)
    if not datos:
        raise HTTPException(status_code=401, detail="Token inválido o vencido")

    usuario = db.get(Usuario, int(datos["sub"]))
    if not usuario or not usuario.activo:
        raise HTTPException(status_code=401, detail="Usuario no válido")

    return usuario

def require_roles(*roles_permitidos: str):
    def verificar(
        usuario: Usuario = Depends(usuario_actual),
        db: Session = Depends(get_db),
    ) -> Usuario:
        rol = db.get(Rol, usuario.id_rol)
        if not rol or rol.nombre not in roles_permitidos:
            raise HTTPException(status_code=403 ,detail="No tienes autorizacion o permiso para esta accion")
        return usuario
    return verificar

