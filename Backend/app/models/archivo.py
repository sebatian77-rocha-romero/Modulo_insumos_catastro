from datetime import datetime
from sqlalchemy import String, ForeignKey, DateTime, func, BigInteger, CheckConstraint
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base

class Archivo(Base):
    __tablename__ = "archivos"

    id_archivo: Mapped[int] = mapped_column(primary_key=True)
    id_comprobante: Mapped[int | None] = mapped_column(ForeignKey("comprobantes.id_comprobante"))
    id_solicitud: Mapped[int | None] = mapped_column(ForeignKey("solicitudes.id_solicitud"))
    id_usuario_subio: Mapped[int] = mapped_column(ForeignKey("usuarios.id_usuario"))
    tipo: Mapped[str] = mapped_column(String(30))
    nombre_original: Mapped[str] = mapped_column(String(255))
    ruta_minio: Mapped[str] = mapped_column(String(300), unique=True)
    tamano_bytes: Mapped[int] = mapped_column(BigInteger)
    hash_sha256: Mapped[str] = mapped_column(String(64))
    fecha_subida: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    __table_args__ = (
        CheckConstraint(
            "(id_comprobante IS NOT NULL)::int + (id_solicitud IS NOT NULL)::int = 1",
            name="ck_archivo_un_origen",
        ),
)


    