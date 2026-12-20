from pwdlib import PasswordHash
password_hash = PasswordHash.recommended()

import jwt
from datetime import datetime, timedelta, timezone
from app.config import settings

def crear_token(id_usuario: int, rol: str) -> str:
    expira = datetime.now(timezone.utc) + timedelta(minutes=settings.jwt_minutos)
    contenido = {
        "sub": str(id_usuario),
        "rol": rol,
        "exp": expira,
    }
    return jwt.encode(contenido, settings.secret_key, algorithm=settings.jwt_algoritmo)


def verificar_contrasena(plana: str, hash_guardado: str) -> bool:
    return password_hash.verify(plana, hash_guardado )

def Leer_token(token: str) -> dict | None:
    try:
        return jwt.decode(token, settings.secret_key, algorithms=[settings.jwt_algoritmo])
    except jwt.PyJWTError:
        return None


def hashear_contrasena(plana: str) -> str:
    return password_hash.hash(plana) 