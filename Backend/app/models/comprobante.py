from datetime import datetime, date
from decimal import Decimal
from sqlalchemy import String, Date, DateTime, func, ForeignKey, Numeric, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base

class Comprobante(Base):
    __tablename__ = "comprobantes"
    id_comprobante: Mapped[int] = mapped_column(primary_key=True)
    tipo_comprobante: Mapped[str] = mapped_column(String(100))
    id_proveedor: Mapped[int] = mapped_column(ForeignKey("proveedores.id_proveedor"))
    id_usuario_registro: Mapped[int] = mapped_column(ForeignKey("usuarios.id_usuario"))
    uuid_cfdi: Mapped[str | None] = mapped_column(String(36), unique=True)
    folio: Mapped[str | None] = mapped_column(String(50))
    fecha_emision: Mapped[date] = mapped_column(Date)
    fecha_registro: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    monto_subtotal: Mapped[Decimal | None] = mapped_column(Numeric(12, 2))
    monto_impuesto: Mapped[Decimal | None] = mapped_column(Numeric(12, 2))
    monto_total: Mapped[Decimal] = mapped_column(Numeric(12, 2))
    metodo_pago: Mapped[str] = mapped_column(String(50))
    ubicacion_original_fisico: Mapped[str | None] = mapped_column(String(150))
    notas: Mapped[str | None] = mapped_column(Text)
