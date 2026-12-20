from datetime import date

from fastapi import APIRouter, Depends, Query
from sqlalchemy import select, func
from sqlalchemy.orm import Session

from app.dependencias import get_db, usuario_actual
from app.models.movimientos import Movimiento
from app.models.insumo import Insumo
from app.models.usuario import Usuario

router = APIRouter(prefix="/movimientos", tags=["movimientos"], dependencies=[Depends(usuario_actual)])


@router.get("")
def listar_movimientos(
    id_insumo: int | None = None,
    tipo: str | None = None,
    desde: date | None = None,
    hasta: date | None = None,
    pagina: int = Query(1, ge=1),
    por_pagina: int = Query(20, ge=1, le=200),
    db: Session = Depends(get_db),
):
    filtros = []
    if id_insumo:
        filtros.append(Movimiento.id_insumo == id_insumo)
    if tipo:
        filtros.append(Movimiento.tipo == tipo)
    if desde:
        filtros.append(func.date(Movimiento.fecha_hora) >= desde)
    if hasta:
        filtros.append(func.date(Movimiento.fecha_hora) <= hasta)

    total = db.scalar(select(func.count()).select_from(Movimiento).where(*filtros))

    filas = db.execute(
        select(Movimiento, Insumo.nombre, Usuario.nombre, Usuario.p_apellido)
        .join(Insumo, Insumo.id_insumo == Movimiento.id_insumo)
        .join(Usuario, Usuario.id_usuario == Movimiento.id_usuario)
        .where(*filtros)
        .order_by(Movimiento.fecha_hora.desc(), Movimiento.id_movimiento.desc())
        .offset((pagina - 1) * por_pagina).limit(por_pagina)
    ).all()

    items = [{
        "id_movimiento": m.id_movimiento,
        "fecha_hora": m.fecha_hora,
        "tipo": m.tipo,
        "id_insumo": m.id_insumo,
        "insumo": insumo,
        "cantidad": m.cantidad,
        "existencia_anterior": m.existencia_anterior,
        "existencia_nueva": m.existencia_nueva,
        "usuario": f"{nom} {ape}",
        "id_entrada": m.id_entrada,
        "id_solicitud": m.id_solicitud,
        "id_inventario": m.id_inventario,
    } for m, insumo, nom, ape in filas]
    return {"items": items, "total": total}