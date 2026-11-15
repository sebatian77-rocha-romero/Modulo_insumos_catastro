from pydantic import BaseModel, ConfigDict, Field

class Crear_Insumo(BaseModel):
    id_categoria: int 
    id_unidad: int
    nombre: str = Field(min_length=1, max_length=200)
    stock_minimo: int = Field(default=0, ge=0)
    stock_maximo: int | None = Field(default=None, ge=0)
    ubicacion_actual: str | None = Field(default=None, max_length=200)
    codigo: str | None = Field(default=None, min_length=1, max_length=50)
    descripcion: str | None = Field(default=None, max_length=255)

class Editar_Insumo(BaseModel):
    id_categoria: int | None = None
    id_unidad: int | None = None
    nombre: str | None = Field(default=None, min_length=1, max_length=200)
    stock_minimo: int | None = Field(default=None, ge=0)
    stock_maximo: int | None = Field(default=None, ge=0)
    ubicacion_actual: str | None = Field(default=None, max_length=200)
    descripcion: str = Field(default=None, max_length=255)
    codigo: str | None = Field(default=None, min_length=1, max_length=50)
    activo: bool | None = None

class Salida_Insumo(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id_insumo: int
    id_categoria: int 
    id_unidad: int
    nombre: str
    stock_minimo: int
    stock_maximo: int | None
    existencia_actual: int
    ubicacion_actual: str | None
    codigo: str | None
    descripcion: str | None
    activo: bool 

class Pagina_Insumo(BaseModel):
    items: list[Salida_Insumo]
    total: int