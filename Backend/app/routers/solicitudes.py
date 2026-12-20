from datetime import date, datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query, Request
from sqlalchemy import select, func
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.dependencias import get_db, usuario_actual
from app.models.solicitudes import Solicitud
from app.models.detalle_solicitud import DetalleSolicitud
from app.models.usuario import Usuario
from app.models.departamento import Departamento
from app.models.rol import Rol
from app.models.insumo import Insumo
from app.models.movimientos import Movimiento
from app.models.bitacora import Bitacora
from app.schemas.solicitud import (
    Crear_Solicitud, Rechazar_Solicitud, Entregar_Solicitud,
    Pagina_Solicitud, Salida_Detalle_Solicitud,
)

router = APIRouter(prefix="/solicitudes", tags=["solicitudes"],
                   dependencies=[Depends(usuario_actual)])

# ajusta a los nombres reales de la tabla roles
ROLES_CREAN = ("supervisor", "administrador", "administrativo")
ROLES_GESTIONAN = ("administrador", "administrativo")   # autoriza, rechaza, entrega


# //////////// ayudas
def nombre_rol(db: Session, usuario: Usuario) -> str:
    rol = db.get(Rol, usuario.id_rol)
    return rol.nombre if rol else ""


def exigir_rol(db: Session, usuario: Usuario, roles: tuple) -> str:
    rol = nombre_rol(db, usuario)
    if rol not in roles:
        raise HTTPException(403, "No tienes permiso para esta acción")
    return rol


def bitacora(db, usuario, request, accion, id_reg, anterior=None, nuevo=None):
    db.add(Bitacora(
        id_usuario=usuario.id_usuario, accion=accion, tabla_afectada="solicitudes",
        id_registro_afectado=id_reg, valor_anterior=anterior, valor_nuevo=nuevo,
        ip_origen=request.client.host if request.client else "desconocida",
    ))


def obtener(db: Session, id_solicitud: int) -> Solicitud:
    solicitud = db.get(Solicitud, id_solicitud, with_for_update=True)
    if not solicitud :
        raise HTTPException(404, "Solicitud no encontrada")
    return solicitud


# crear
@router.post("", status_code=201)
def crear_solicitud(datos: Crear_Solicitud, request: Request,
                    db: Session = Depends(get_db), usuario: Usuario = Depends(usuario_actual)):
    exigir_rol(db, usuario, ROLES_CREAN)

    id_dep = datos.id_departamento or usuario.id_departamento
    if id_dep is None:
        raise HTTPException(400, "Indica el departamento de la solicitud")
    dep = db.get(Departamento, id_dep)
    if not dep or not dep.activo:
        raise HTTPException(400, "Departamento inválido o inactivo")

    ids = [l.id_insumo for l in datos.lineas]
    if len(ids) != len(set(ids)):
        raise HTTPException(400, "Hay insumos repetidos en la solicitud")
    for l in datos.lineas:
        ins = db.get(Insumo, l.id_insumo)
        if not ins or not ins.activo:
            raise HTTPException(400, f"El insumo {l.id_insumo} no existe o está inactivo")

    sol = Solicitud(id_usuario_solicitante=usuario.id_usuario, id_departamento=id_dep,
                    observaciones=datos.observaciones, estado="pendiente")
    db.add(sol)
    db.flush()
    for l in datos.lineas:
        db.add(DetalleSolicitud(id_solicitud=sol.id_solicitud, id_insumo=l.id_insumo,
                                cantidad_solicitada=l.cantidad))
    bitacora(db, usuario, request, "crear_solicitud", sol.id_solicitud,
             nuevo={"estado": "pendiente", "lineas": len(datos.lineas)})
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "No se pudo guardar la solicitud")
    return {"id_solicitud": sol.id_solicitud, "estado": sol.estado}


# listar
@router.get("", response_model=Pagina_Solicitud)
def listar_solicitudes(
    estado: str | None = None,
    desde: date | None = None,
    hasta: date | None = None,
    pagina: int = Query(1, ge=1),
    por_pagina: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(usuario_actual),
):
    filtros = []
    # quien no gestiona solo ve las suyas
    if nombre_rol(db, usuario) not in ROLES_GESTIONAN:
        filtros.append(Solicitud.id_usuario_solicitante == usuario.id_usuario)
    if estado:
        filtros.append(Solicitud.estado == estado)
    if desde:
        filtros.append(func.date(Solicitud.fecha_solicitud) >= desde)
    if hasta:
        filtros.append(func.date(Solicitud.fecha_solicitud) <= hasta)

    total = db.scalar(select(func.count()).select_from(Solicitud).where(*filtros))

    consulta = (
        select(Solicitud, Usuario.nombre, Usuario.p_apellido, Departamento.nombre,
               func.count(DetalleSolicitud.id_detalle))
        .join(Usuario, Usuario.id_usuario == Solicitud.id_usuario_solicitante)
        .join(Departamento, Departamento.id_departamento == Solicitud.id_departamento)
        .outerjoin(DetalleSolicitud, DetalleSolicitud.id_solicitud == Solicitud.id_solicitud)
        .where(*filtros)
        .group_by(Solicitud.id_solicitud, Usuario.nombre, Usuario.p_apellido, Departamento.nombre)
        .order_by(Solicitud.fecha_solicitud.desc())
        .offset((pagina - 1) * por_pagina).limit(por_pagina)
    )
    items = [{
        "id_solicitud": s.id_solicitud,
        "solicitante": f"{nom} {ape}",
        "departamento": dep,
        "estado": s.estado,
        "fecha_solicitud": s.fecha_solicitud,
        "total_lineas": n,
        "folio_vale": s.folio_vale,
    } for s, nom, ape, dep, n in db.execute(consulta).all()]
    return {"items": items, "total": total}


#detalle
@router.get("/{id_solicitud}", response_model=Salida_Detalle_Solicitud)
def detalle_solicitud(id_solicitud: int, db: Session = Depends(get_db),
                      usuario: Usuario = Depends(usuario_actual)):
    sol = obtener(db, id_solicitud)
    if (nombre_rol(db, usuario) not in ROLES_GESTIONAN
            and sol.id_usuario_solicitante != usuario.id_usuario):
        raise HTTPException(403, "No puedes ver esta solicitud")

    solicitante = db.get(Usuario, sol.id_usuario_solicitante)
    dep = db.get(Departamento, sol.id_departamento)
    filas = db.execute(
        select(DetalleSolicitud, Insumo)
        .join(Insumo, Insumo.id_insumo == DetalleSolicitud.id_insumo)
        .where(DetalleSolicitud.id_solicitud == id_solicitud)
        .order_by(DetalleSolicitud.id_detalle)
    ).all()
    return {
        "id_solicitud": sol.id_solicitud,
        "solicitante": f"{solicitante.nombre} {solicitante.p_apellido}",
        "departamento": dep.nombre,
        "estado": sol.estado,
        "folio_vale": sol.folio_vale,
        "fecha_solicitud": sol.fecha_solicitud,
        "fecha_autorizacion": sol.fecha_autorizacion,
        "fecha_entrega": sol.fecha_entrega,
        "motivo_rechazo": sol.motivo_rechazo,
        "observaciones": sol.observaciones,
        "lineas": [{
            "id_insumo": i.id_insumo, "nombre": i.nombre,
            "existencia_actual": i.existencia_actual,
            "cantidad_solicitada": d.cantidad_solicitada,
            "cantidad_entregada": d.cantidad_entregada,
        } for d, i in filas],
    }


#autorizar
@router.post("/{id_solicitud}/autorizar")
def autorizar_solicitud(id_solicitud: int, request: Request,
                        db: Session = Depends(get_db), usuario: Usuario = Depends(usuario_actual)):
    exigir_rol(db, usuario, ROLES_GESTIONAN)
    sol = obtener(db, id_solicitud)
    if sol.estado != "pendiente":
        raise HTTPException(409, f"La solicitud ya está {sol.estado}")

    anterior = sol.estado
    sol.estado = "autorizada"
    sol.id_usuario_autoriza = usuario.id_usuario
    sol.fecha_autorizacion = datetime.now(timezone.utc)
    bitacora(db, usuario, request, "autorizar_solicitud", sol.id_solicitud,
             {"estado": anterior}, {"estado": "autorizada"})
    db.commit()
    return {"id_solicitud": sol.id_solicitud, "estado": sol.estado}


#rechazar
@router.post("/{id_solicitud}/rechazar")
def rechazar_solicitud(id_solicitud: int, datos: Rechazar_Solicitud, request: Request,
                       db: Session = Depends(get_db), usuario: Usuario = Depends(usuario_actual)):
    exigir_rol(db, usuario, ROLES_GESTIONAN)
    sol = obtener(db, id_solicitud)
    if sol.estado != "pendiente":
        raise HTTPException(409, f"La solicitud ya está {sol.estado}")

    sol.estado = "rechazada"
    sol.id_usuario_autoriza = usuario.id_usuario
    sol.fecha_autorizacion = datetime.now(timezone.utc)
    sol.motivo_rechazo = datos.motivo
    bitacora(db, usuario, request, "rechazar_solicitud", sol.id_solicitud,
             {"estado": "pendiente"}, {"estado": "rechazada", "motivo": datos.motivo})
    db.commit()
    return {"id_solicitud": sol.id_solicitud, "estado": sol.estado}


#entregar (total o parcial)
@router.post("/{id_solicitud}/entregar")
def entregar_solicitud(id_solicitud: int, request: Request,
                       datos: Entregar_Solicitud | None = None,
                       db: Session = Depends(get_db), usuario: Usuario = Depends(usuario_actual)):
    exigir_rol(db, usuario, ROLES_GESTIONAN)
    sol = obtener(db, id_solicitud)
    if sol.estado not in ("autorizada", "parcial"):
        raise HTTPException(409, f"No se puede entregar una solicitud {sol.estado}")

    detalles = db.scalars(
        select(DetalleSolicitud).where(DetalleSolicitud.id_solicitud == id_solicitud)
        .order_by(DetalleSolicitud.id_insumo)          # orden fijo: evita bloqueos cruzados
    ).all()
    por_insumo = {d.id_insumo: d for d in detalles}

    # qué entregar en esta salida
    if datos and datos.lineas:
        a_entregar = {}
        for l in datos.lineas:
            if l.id_insumo not in por_insumo:
                raise HTTPException(400, f"El insumo {l.id_insumo} no pertenece a la solicitud")
            a_entregar[l.id_insumo] = a_entregar.get(l.id_insumo, 0) + l.cantidad
    else:
        a_entregar = {d.id_insumo: d.cantidad_solicitada - d.cantidad_entregada for d in detalles}

    movimientos = 0
    for id_insumo in sorted(a_entregar):
        cantidad = a_entregar[id_insumo]
        if cantidad <= 0:
            continue
        det = por_insumo[id_insumo]
        pendiente = det.cantidad_solicitada - det.cantidad_entregada
        if cantidad > pendiente:
            raise HTTPException(400, f"El insumo {id_insumo} solo tiene {pendiente} pendientes")

        ins = db.get(Insumo, id_insumo, with_for_update=True)
        if ins.existencia_actual < cantidad:
            raise HTTPException(400, f"Existencia insuficiente de '{ins.nombre}': "
                                     f"hay {ins.existencia_actual}, se piden {cantidad}")

        anterior = ins.existencia_actual
        ins.existencia_actual = anterior - cantidad
        det.cantidad_entregada += cantidad
        db.add(Movimiento(tipo="salida", id_insumo=id_insumo, cantidad=cantidad,
                          existencia_anterior=anterior, existencia_nueva=ins.existencia_actual,
                          id_solicitud=sol.id_solicitud, id_usuario=usuario.id_usuario))
        movimientos += 1

    if movimientos == 0:
        raise HTTPException(400, "No hay nada que entregar")

    completa = all(d.cantidad_entregada >= d.cantidad_solicitada for d in detalles)
    anterior_estado = sol.estado
    sol.estado = "entregada" if completa else "parcial"
    sol.id_usuario_entrega = usuario.id_usuario
    sol.fecha_entrega = datetime.now(timezone.utc)
    if not sol.folio_vale:
        sol.folio_vale = f"VAL-{datetime.now().year}-{sol.id_solicitud:05d}"

    bitacora(db, usuario, request, "entregar_solicitud", sol.id_solicitud,
             {"estado": anterior_estado}, {"estado": sol.estado, "folio_vale": sol.folio_vale})
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "No se pudo registrar la entrega")
    return {"id_solicitud": sol.id_solicitud, "estado": sol.estado, "folio_vale": sol.folio_vale}