from pydantic import BaseModel, ConfigDict, Field

class Crear_Proveedor(BaseModel):
    rfc: str = Field(min_length=12, max_lenght=13)
    razon_social: str = Field(min_length=1, max_lenght=200)
    nombre_comercial: str | None = Field(default=None, max_lenght=200)
    telefono: str | None = Field(default=None, max_lenght=20)
    correo: str | None = Field(default=None, max_lenght=150)

class Editar_Proveedor(BaseModel):
    rfc: str | None = Field(default=None, min_length=12, max_lenght=13)
    razon_social: str = Field(default=None, min_length=1, max_lenght=200)
    nombre_comercial: str | None = Field(default=None, max_lenght=200)
    telefono: str | None = Field(default=None, max_lenght=20)
    correo: str | None = Field(default=None, max_lenght=150)
    activo: bool | None = None

class Salida_Proveedor(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id_proveedor: int
    rfc: str
    razon_social: str 
    nombre_comercial: str | None
    telefono: str | None
    correo: str | None
    activo: bool