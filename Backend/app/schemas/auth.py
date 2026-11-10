from pydantic import BaseModel

class LoginEntrada(BaseModel):
    correo: str
    contrasena: str

class TokenSalida(BaseModel):
    access_token: str
    token_type: str = "bearer"
    nombre: str
    rol: str

