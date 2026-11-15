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
    metodo_pago: str = Field(default=None, min_length=1, max_length=50)
    ubicacion_original_fisico: str | None = Field(default=None, max_length=150)
    notas: str | None = None
    # datos de la entrada
    fecha_entrega: date
    observaciones: str | None = None
    # las líneas
    lineas: list[Linea_Entrada] = Field(min_length=1)