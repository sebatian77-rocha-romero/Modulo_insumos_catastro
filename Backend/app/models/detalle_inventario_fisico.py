from sqlalchemy import String, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base

class DetalleInventarioFisico(Base):
    __tablename__ = "detalle_inventario_fisico"
    id_detalle: Mapped[int] = mapped_column(primary_key=True)
    id_inventario: Mapped[int] = mapped_column(ForeignKey("inventario_fisico.id_inventario"))
    id_insumo: Mapped[int] = mapped_column(ForeignKey("insumos.id_insumo"))
    existencia_sistema: Mapped[int] = mapped_column()
    existencia_contada: Mapped[int | None] = mapped_column()
    diferencia: Mapped[int | None] = mapped_column()
    observaciones: Mapped[str | None] = mapped_column(String(255))