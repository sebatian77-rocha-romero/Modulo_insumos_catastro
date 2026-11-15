from pydantic import BaseModel, ConfigDict, Field

class Crear_Unidad(BaseModel):
    nombre: str = Field(min_length=1)
    abreviatura: str | None = None
    clave_sat: str | None = None

class Editar_Unidad(BaseModel):
    nombre: str | None = Field(default=None, min_length=1)
    abreviatura: str | None = None
    clave_sat: str | None = None
    activo: bool | None = None

class Salida_Unidad(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id_unidad: int
    nombre: str
    abreviatura: str | None
    clave_sat: str | None
    activo: bool