from datetime import datetime
from sqlalchemy import String, ForeignKey, DateTime, func, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base

class Solicitud(Base):
    __tablename__ = "solicitudes"

    id_solicitud: Mapped[int] = mapped_column(primary_key=True)
    id_usuario_solicitante: Mapped[int] = mapped_column(ForeignKey("usuarios.id_usuario"))
    id_departamento: Mapped[int] = mapped_column(ForeignKey("departamentos.id_departamento"))
    id_usuario_autoriza: Mapped[int | None] = mapped_column(ForeignKey("usuarios.id_usuario"))
    id_usuario_entrega: Mapped[int | None] = mapped_column(ForeignKey("usuarios.id_usuario"))
    folio_vale: Mapped[str | None] = mapped_column(String(30), unique=True)
    fecha_solicitud: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    fecha_autorizacion: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    fecha_entrega: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    motivo_rechazo: Mapped[str | None] = mapped_column(String(255))
    observaciones: Mapped[str | None] = mapped_column(Text)
    estado: Mapped[str] = mapped_column(String(20), default="pendiente")
