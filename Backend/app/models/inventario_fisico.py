from datetime import datetime
from sqlalchemy import String, ForeignKey, DateTime, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base

class InventarioFisico(Base):
    __tablename__ = "inventario_fisico"
    id_inventario: Mapped[int] = mapped_column(primary_key=True)
    id_usuario_responsable: Mapped[int] = mapped_column(ForeignKey("usuarios.id_usuario"))
    periodo: Mapped[str] = mapped_column(String(7))
    fecha_inicio: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    fecha_cierre: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    activo: Mapped[bool] = mapped_column(default=True)
    observaciones: Mapped[str | None] = mapped_column(String(255))