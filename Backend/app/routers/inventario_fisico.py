from datetime import date, datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, Field
from sqlalchemy import select, func, case
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.dependencias import get_db, usuario_actual
from app.models.usuario import Usuario
from app.models.rol import Rol
from app.models.insumo import Insumo
from app.models.movimientos import Movimiento
from app.models.bitacora import Bitacora
from app.models.inventario_fisico import InventarioFisico              
from app.models.detalle_inventario_fisico import DetalleInventarioFisico

router = APIRouter(prefix="/inventario-fisico", tags=["inventario fisico"],
                   dependencies=[Depends(usuario_actual)])

GESTION = ("administrador", "administrativo")


class Abrir_Conteo(BaseModel):
    observaciones: str | None = Field(default=None, max_length=255)


class Linea_Conteo(BaseModel):
    id_detalle: int
    existencia_contada: int | None = Field(default=None, ge=0)
    observaciones: str | None = Field(default=None, max_length=255)


class Guardar_Conteo(BaseModel):
    lineas: list[Linea_Conteo]


# ---------- ayudas ----------
def exigir_gestion(db: Session, usuario: Usuario):
    rol = db.get(Rol, usuario.id_rol)
    if not rol or rol.nombre not in GESTION:
        raise HTTPException(403, "No tienes permiso para esta acción")


def bitacora(db, usuario, request, accion, id_reg, anterior=None, nuevo=None):
    db.add(Bitacora(
        id_usuario=usuario.id_usuario, accion=accion, tabla_afectada="inventario_fisico",
        id_registro_afectado=id_reg, valor_anterior=anterior, valor_nuevo=nuevo,
        ip_origen=request.client.host if request.client else "desconocida",
    ))


def obtener(db: Session, id_inventario: int) -> InventarioFisico:
    conteo = db.get(InventarioFisico, id_inventario)
    if not conteo:
        raise HTTPException(404, "Conteo no encontrado")
    return conteo


def exigir_abierto(conteo: InventarioFisico):
    if not conteo.activo:
        raise HTTPException(409, "El conteo ya está cerrado")


# ---------- listar ----------
@router.get("")
def listar_conteos(db: Session = Depends(get_db)):
    D = DetalleInventarioFisico
    filas = db.execute(
        select(InventarioFisico, Usuario.nombre, Usuario.p_apellido,
               func.count(D.id_detalle), func.count(D.existencia_contada),
               func.count(case((D.diferencia != 0, 1))))
        .join(Usuario, Usuario.id_usuario == InventarioFisico.id_usuario_responsable)
        .outerjoin(D, D.id_inventario == InventarioFisico.id_inventario)
        .group_by(InventarioFisico.id_inventario, Usuario.nombre, Usuario.p_apellido)
        .order_by(InventarioFisico.fecha_inicio.desc())
    ).all()
    return [{
        "id_inventario": c.id_inventario, "periodo": c.periodo,
        "responsable": f"{nom} {ape}", "fecha_inicio": c.fecha_inicio,
        "fecha_cierre": c.fecha_cierre, "abierto": c.activo,
        "total": total, "contados": contados, "con_diferencia": difs,
    } for c, nom, ape, total, contados, difs in filas]


# ---------- abrir ----------
@router.post("", status_code=201)
def abrir_conteo(request: Request, datos: Abrir_Conteo | None = None,
                 db: Session = Depends(get_db), usuario: Usuario = Depends(usuario_actual)):
    exigir_gestion(db, usuario)
    if db.scalar(select(func.count()).select_from(InventarioFisico).where(InventarioFisico.activo.is_(True))):
        raise HTTPException(409, "Ya hay un conteo abierto. Ciérralo antes de iniciar otro")

    insumos = db.scalars(select(Insumo).where(Insumo.activo.is_(True)).order_by(Insumo.nombre)).all()
    if not insumos:
        raise HTTPException(400, "No hay insumos activos para contar")

    hoy = date.today()
    conteo = InventarioFisico(
        id_usuario_responsable=usuario.id_usuario, periodo=f"{hoy.year}-{hoy.month:02d}",
        activo=True, observaciones=datos.observaciones if datos else None,
    )
    db.add(conteo)
    db.flush()
    for i in insumos:      # foto de la existencia del sistema en este momento
        db.add(DetalleInventarioFisico(
            id_inventario=conteo.id_inventario, id_insumo=i.id_insumo,
            existencia_sistema=int(i.existencia_actual)))
    bitacora(db, usuario, request, "abrir_conteo", conteo.id_inventario,
             nuevo={"periodo": conteo.periodo, "insumos": len(insumos)})
    db.commit()
    return {"id_inventario": conteo.id_inventario, "periodo": conteo.periodo}


# ---------- detalle ----------
@router.get("/{id_inventario}")
def detalle_conteo(id_inventario: int, db: Session = Depends(get_db)):
    conteo = obtener(db, id_inventario)
    responsable = db.get(Usuario, conteo.id_usuario_responsable)
    filas = db.execute(
        select(DetalleInventarioFisico, Insumo.nombre, Insumo.codigo)
        .join(Insumo, Insumo.id_insumo == DetalleInventarioFisico.id_insumo)
        .where(DetalleInventarioFisico.id_inventario == id_inventario)
        .order_by(Insumo.nombre)
    ).all()
    return {
        "id_inventario": conteo.id_inventario, "periodo": conteo.periodo,
        "responsable": f"{responsable.nombre} {responsable.p_apellido}",
        "fecha_inicio": conteo.fecha_inicio, "fecha_cierre": conteo.fecha_cierre,
        "abierto": conteo.activo, "observaciones": conteo.observaciones,
        "lineas": [{
            "id_detalle": d.id_detalle, "id_insumo": d.id_insumo, "nombre": nombre,
            "codigo": codigo, "existencia_sistema": d.existencia_sistema,
            "existencia_contada": d.existencia_contada, "diferencia": d.diferencia,
            "observaciones": d.observaciones,
        } for d, nombre, codigo in filas],
    }


# ---------- guardar avance del conteo ----------
@router.put("/{id_inventario}/conteo")
def guardar_conteo(id_inventario: int, datos: Guardar_Conteo,
                   db: Session = Depends(get_db), usuario: Usuario = Depends(usuario_actual)):
    exigir_gestion(db, usuario)
    conteo = obtener(db, id_inventario)
    exigir_abierto(conteo)

    for l in datos.lineas:
        det = db.get(DetalleInventarioFisico, l.id_detalle)
        if not det or det.id_inventario != id_inventario:
            raise HTTPException(400, f"La línea {l.id_detalle} no pertenece a este conteo")
        det.existencia_contada = l.existencia_contada
        det.diferencia = None if l.existencia_contada is None else l.existencia_contada - det.existencia_sistema
        det.observaciones = l.observaciones
    db.commit()
    return {"guardadas": len(datos.lineas)}


# ---------- cerrar y ajustar ----------
@router.post("/{id_inventario}/cerrar")
def cerrar_conteo(id_inventario: int, request: Request, db: Session = Depends(get_db),
                  usuario: Usuario = Depends(usuario_actual)):
    exigir_gestion(db, usuario)
    conteo = obtener(db, id_inventario)
    exigir_abierto(conteo)

    lineas = db.scalars(
        select(DetalleInventarioFisico).where(DetalleInventarioFisico.id_inventario == id_inventario)
        .order_by(DetalleInventarioFisico.id_insumo)          # orden fijo: evita bloqueos cruzados
    ).all()
    faltan = [l for l in lineas if l.existencia_contada is None]
    if faltan:
        raise HTTPException(400, f"Faltan {len(faltan)} insumo(s) por contar")

    ajustes = 0
    for l in lineas:
        insumo = db.get(Insumo, l.id_insumo, with_for_update=True)
        anterior = int(insumo.existencia_actual)
        if anterior == l.existencia_contada:
            continue
        insumo.existencia_actual = l.existencia_contada
        db.add(Movimiento(
            tipo="ajuste", id_insumo=l.id_insumo, cantidad=abs(l.existencia_contada - anterior),
            existencia_anterior=anterior, existencia_nueva=l.existencia_contada,
            id_inventario=id_inventario, id_usuario=usuario.id_usuario))
        ajustes += 1

    conteo.activo = False
    conteo.fecha_cierre = datetime.now(timezone.utc)
    bitacora(db, usuario, request, "cerrar_conteo", id_inventario,
             {"abierto": True}, {"abierto": False, "ajustes": ajustes})
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "No se pudo cerrar el conteo")
    return {"id_inventario": id_inventario, "ajustes": ajustes}