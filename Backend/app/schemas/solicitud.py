from datetime import datetime
from pydantic import BaseModel, Field


class Linea_Solicitud(BaseModel):
    id_insumo: int
    cantidad: int = Field(gt=0)


class Crear_Solicitud(BaseModel):
    id_departamento: int | None = None      # si no viene, se usa el del usuario
    observaciones: str | None = None
    lineas: list[Linea_Solicitud] = Field(min_length=1)


class Rechazar_Solicitud(BaseModel):
    motivo: str = Field(min_length=3, max_length=255)


class Entregar_Solicitud(BaseModel):
    # Si no se manda, se entrega todo lo pendiente.
    lineas: list[Linea_Solicitud] | None = None


class Salida_Solicitud_Lista(BaseModel):
    id_solicitud: int
    solicitante: str
    departamento: str
    estado: str
    fecha_solicitud: datetime
    total_lineas: int
    folio_vale: str | None = None


class Pagina_Solicitud(BaseModel):
    items: list[Salida_Solicitud_Lista]
    total: int


class Linea_Detalle_Solicitud(BaseModel):
    id_insumo: int
    nombre: str
    existencia_actual: int
    cantidad_solicitada: int
    cantidad_entregada: int


class Salida_Detalle_Solicitud(BaseModel):
    id_solicitud: int
    solicitante: str
    departamento: str
    estado: str
    folio_vale: str | None = None
    fecha_solicitud: datetime
    fecha_autorizacion: datetime | None = None
    fecha_entrega: datetime | None = None
    motivo_rechazo: str | None = None
    observaciones: str | None = None
    lineas: list[Linea_Detalle_Solicitud]