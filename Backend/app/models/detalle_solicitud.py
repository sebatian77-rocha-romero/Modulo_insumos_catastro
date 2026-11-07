from sqlalchemy import String, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base

class DetalleSolicitud(Base):
    __tablename__ = "detalle_solicitud"
    id_detalle: Mapped[int] = mapped_column(primary_key=True)
    id_solicitud: Mapped[int] = mapped_column(ForeignKey("solicitudes.id_solicitud"))
    id_insumo: Mapped[int] = mapped_column(ForeignKey("insumos.id_insumo"))
    cantidad_solicitada: Mapped[int] = mapped_column()
    cantidad_entregada: Mapped[int] = mapped_column(default=0)
