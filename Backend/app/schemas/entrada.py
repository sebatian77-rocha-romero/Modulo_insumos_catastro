from datetime import date
from decimal import Decimal
from pydantic import BaseModel, Field

class Linea_Entrada(BaseModel):
    id_insumo: int
    cantidad: int = Field(gt=0)
    costo_unitario: Decimal = Field(ge=0, max_digits=12, decimal_places=2)

class Crear_Entrada(BaseModel):
    # datos del comprobante
    tipo_comprobante: str = Field(min_length=1, max_length=100)
    id_proveedor: int
    uuid_cfdi: str | None = Field(default=None, min_length=36, max_length=36)
    folio: str | None = Field(default=None, min_length=1, max_length=50)
    fecha_emision: date
    monto_subtotal: Decimal | None = Field(default=None, ge=0, max_digits=12, decimal_places=2)  
    monto_impuesto: Decimal | None = Field(default=None, ge=0, max_digits=12, decimal_places=2)
    monto_total: Decimal = Field(ge=0, max_digits=12, decimal_places=2)
    metodo_pago: str = Field(min_length=1, max_length=50)
    ubicacion_original_fisico: str | None = Field(default=None, max_length=150)
    notas: str | None = None
    # datos de la entrada
    fecha_entrega: date
    observaciones: str | None = None
    # las líneas
    lineas: list[Linea_Entrada] = Field(min_length=1)


class Salida_Entrada_Lista(BaseModel):
    id_entrada: int
    folio: str | None
    fecha_entrega: date
    proveedor: str
    num_insumos: int
    total: Decimal
    registro: str
    validacion: bool

class Pagina_Entrada(BaseModel):
    items: list[Salida_Entrada_Lista]
    total: int

class Linea_Detalle(BaseModel):
    id_insumo: int
    nombre: str
    cantidad: int
    costo_unitario: Decimal
    subtotal: Decimal

class Salida_Detalle_Entrada(BaseModel):
    id_entrada: int
    id_comprobante: int
    tipo_comprobante: str
    folio: str | None
    uuid_cfdi: str | None
    fecha_emision: date
    proveedor: str
    monto_subtotal: Decimal | None
    monto_impuesto: Decimal | None
    monto_total: Decimal
    metodo_pago: str | None
    ubicacion_original_fisico: str | None
    notas: str | None
    fecha_entrega: date
    observaciones: str | None
    registro: str
    validacion: bool
    lineas: list[Linea_Detalle]