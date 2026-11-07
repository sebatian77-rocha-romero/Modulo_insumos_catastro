from datetime import datetime
from sqlalchemy import String, ForeignKey, DateTime, func
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base

class Bitacora(Base):
    __tablename__ = "bitacora"
    id_bitacora: Mapped[int] = mapped_column(primary_key=True)
    id_usuario: Mapped[int] = mapped_column(ForeignKey("usuarios.id_usuario"))
    accion: Mapped[str] = mapped_column(String(50))
    tabla_afectada: Mapped[str] = mapped_column(String(50))
    id_registro_afectado: Mapped[int | None] = mapped_column()
    valor_anterior: Mapped[dict | None] = mapped_column(JSONB)
    valor_nuevo: Mapped[dict | None] = mapped_column(JSONB)
    ip_origen: Mapped[str] = mapped_column(String(45))
    fecha_hora: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
