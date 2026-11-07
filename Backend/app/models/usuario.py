from datetime import datetime
from sqlalchemy import String, ForeignKey, DateTime, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base

class Usuario(Base):
    __tablename__="usuarios"
    id_usuario: Mapped[int] = mapped_column(primary_key=True)
    id_rol: Mapped[int] = mapped_column(ForeignKey("roles.id_rol"))
    id_departamento: Mapped[int | None] = mapped_column(ForeignKey("departamentos.id_departamento"))
    nombre: Mapped[str] = mapped_column(String(100))
    p_apellido: Mapped[str] = mapped_column(String(100))
    s_apellido: Mapped[str | None] = mapped_column(String(100))
    fecha_creacion: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    correo: Mapped[str] = mapped_column(String(100), unique=True)
    contrasena: Mapped[str] = mapped_column(String(255), )
    activo: Mapped[bool] = mapped_column(default=True)
