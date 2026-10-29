from sqlalchemy import String, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base

class Insumo(Base):
    __tablename__ ="insumos"
    id_insumo: Mapped[int] = mapped_column(primary_key=True)
    id_categoria: Mapped[int] = mapped_column(ForeignKey("categorias.id_categoria"))
    id_unidad: Mapped[int] = mapped_column(ForeignKey("unidades_medida.id_unidad"))
    nombre: Mapped[str] = mapped_column(String(100), unique=True)
    stock_maximo:Mapped[int | None] = mapped_column()
    stock_minimo:Mapped[int] = mapped_column(default=0)
    existencia_actual:Mapped[int] = mapped_column(default=0)
    ubicacion_actual:Mapped[str | None] = mapped_column(String(100))
    codigo: Mapped[str | None] = mapped_column(String(50), unique=True)
    descripcion: Mapped[str | None] = mapped_column(String(255))
    activo: Mapped[bool] = mapped_column(default=True)

