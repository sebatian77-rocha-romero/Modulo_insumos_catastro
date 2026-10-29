from sqlalchemy import String
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base

class Unidad(Base):
    __tablename__ = "unidades_medida"
    id_unidad: Mapped[int] = mapped_column(primary_key=True)
    nombre: Mapped[str] = mapped_column(String(100), unique=True)
    abreviatura: Mapped[str | None] = mapped_column(String(50))
    clave_sat: Mapped[str | None] = mapped_column(String(20 ))
    activo: Mapped[bool] = mapped_column(default=True)
