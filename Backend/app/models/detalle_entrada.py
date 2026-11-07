from decimal import Decimal
from sqlalchemy import ForeignKey, Numeric
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base

class DetalleEntrada(Base):
    __tablename__ = "detalle_entrada"
    id_detalle: Mapped[int] = mapped_column(primary_key=True)
    id_entrada: Mapped[int] = mapped_column(ForeignKey("entradas.id_entrada"))
    id_insumo: Mapped[int] = mapped_column(ForeignKey("insumos.id_insumo"))
    cantidad: Mapped[int] = mapped_column()
    costo_unitario: Mapped[Decimal] = mapped_column(Numeric(12, 2))