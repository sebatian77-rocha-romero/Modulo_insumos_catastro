from pydantic import BaseModel, ConfigDict, Field

class Crear_Categoria(BaseModel):
    nom_categoria: str = Field(min_length=1)
    descripcion: str | None = None
    cuenta_contable: str | None = None

class Editar_Categoria(BaseModel):
    nom_categoria: str | None = None
    descripcion: str | None = None
    cuenta_contable: str | None = None
    activo: bool | None = None

class Salida_Categoria(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id_categoria: int
    nom_categoria: str = Field(min_length=1)
    descripcion: str | None
    cuenta_contable: str | None = None
    activo: bool