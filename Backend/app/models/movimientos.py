from datetime import datetime
from sqlalchemy import String, ForeignKey, DateTime, func, CheckConstraint
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base

class Movimiento(Base):
    __tablename__ = "movimientos"
    id_movimiento: Mapped[int] = mapped_column(primary_key=True)
    id_insumo: Mapped[int] = mapped_column(ForeignKey("insumos.id_insumo"))
    tipo: Mapped[str] = mapped_column(String(20))
    cantidad: Mapped[int] = mapped_column()
    existencia_anterior: Mapped[int] = mapped_column()
    existencia_nueva: Mapped[int] = mapped_column()
    id_entrada: Mapped[int | None] = mapped_column(ForeignKey("entradas.id_entrada"))
    id_solicitud: Mapped[int | None] = mapped_column(ForeignKey("solicitudes.id_solicitud"))
    id_inventario: Mapped[int | None] = mapped_column(ForeignKey("inventario_fisico.id_inventario"))
    id_usuario: Mapped[int] = mapped_column(ForeignKey("usuarios.id_usuario"))
    fecha_hora: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    __table_args__ = (
        CheckConstraint(
            "(id_entrada IS NOT NULL)::int + (id_solicitud IS NOT NULL)::int + (id_inventario IS NOT NULL)::int = 1",
            name="ck_movimiento_un_origen",
        ),
    )