from datetime import datetime, date
from sqlalchemy import DateTime, func, ForeignKey, Text, Date
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base

class Entrada(Base):
    __tablename__ = "entradas"
    id_entrada: Mapped[int] = mapped_column(primary_key=True)
    fecha_entrega: Mapped[date] = mapped_column(Date)
    fecha_validacion: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    id_comprobante: Mapped[int] = mapped_column(ForeignKey("comprobantes.id_comprobante"))
    id_usuario_registro: Mapped[int] = mapped_column(ForeignKey("usuarios.id_usuario"))
    id_usuario_validacion: Mapped[int | None] = mapped_column(ForeignKey("usuarios.id_usuario"))
    validacion: Mapped[bool] = mapped_column(default=False)
    observaciones: Mapped[str | None] = mapped_column(Text)