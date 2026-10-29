from sqlalchemy import String
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base

class Categoria(Base):
    __tablename__="categorias"

    id_categoria: Mapped[int] = mapped_column(primary_key=True)
    nom_categoria: Mapped[str] = mapped_column(String(100), unique=True)
    descripcion: Mapped[str | None] = mapped_column(String(255))
    cuenta_contable: Mapped[str | None] = mapped_column(String(50))
    activo: Mapped[bool] = mapped_column(default=True)