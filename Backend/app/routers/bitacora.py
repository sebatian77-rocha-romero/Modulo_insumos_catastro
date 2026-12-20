from datetime import date

from fastapi import APIRouter, Depends, Query
from sqlalchemy import select, func
from sqlalchemy.orm import Session

from app.dependencias import get_db, usuario_actual
from app.models.bitacora import Bitacora
from app.models.usuario import Usuario

router = APIRouter(prefix="/bitacora", tags=["bitacora"], dependencies=[Depends(usuario_actual)])


@router.get("")
def listar_bitacora(
    q: str | None = None,                 # busca en acción o tabla
    id_usuario: int | None = None,
    tabla: str | None = None,
    desde: date | None = None,
    hasta: date | None = None,
    pagina: int = Query(1, ge=1),
    por_pagina: int = Query(20, ge=1, le=200),
    db: Session = Depends(get_db),
):
    filtros = []
    if q:
        patron = f"%{q.strip()}%"
        filtros.append(Bitacora.accion.ilike(patron) | Bitacora.tabla_afectada.ilike(patron))
    if id_usuario:
        filtros.append(Bitacora.id_usuario == id_usuario)
    if tabla:
        filtros.append(Bitacora.tabla_afectada == tabla)
    if desde:
        filtros.append(func.date(Bitacora.fecha_hora) >= desde)
    if hasta:
        filtros.append(func.date(Bitacora.fecha_hora) <= hasta)

    total = db.scalar(select(func.count()).select_from(Bitacora).where(*filtros))

    filas = db.execute(
        select(Bitacora, Usuario.nombre, Usuario.p_apellido)
        .join(Usuario, Usuario.id_usuario == Bitacora.id_usuario)
        .where(*filtros)
        .order_by(Bitacora.fecha_hora.desc(), Bitacora.id_bitacora.desc())
        .offset((pagina - 1) * por_pagina).limit(por_pagina)
    ).all()

    items = [{
        "id_bitacora": b.id_bitacora,
        "fecha_hora": b.fecha_hora,
        "usuario": f"{nom} {ape}",
        "accion": b.accion,
        "tabla_afectada": b.tabla_afectada,
        "id_registro_afectado": b.id_registro_afectado,
        "valor_anterior": b.valor_anterior,
        "valor_nuevo": b.valor_nuevo,
    } for b, nom, ape in filas]
    return {"items": items, "total": total}