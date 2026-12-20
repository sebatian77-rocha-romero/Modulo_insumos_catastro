from datetime import date, datetime
from fastapi import APIRouter, Depends, HTTPException, Query, Request
from sqlalchemy import select, func, or_, delete
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from app.dependencias import get_db, usuario_actual, require_roles
from app.schemas.entrada import Crear_Entrada, Pagina_Entrada, Salida_Detalle_Entrada
from app.models.proveedor import Proveedor
from app.models.comprobante import Comprobante
from app.models.usuario import Usuario
from app.models.rol import Rol
from app.models.insumo import Insumo
from app.models.detalle_entrada import DetalleEntrada
from app.models.entrada import Entrada
from app.models.movimientos import Movimiento
from app.models.bitacora import Bitacora
from app.models.archivo import Archivo
from app.almacenamiento import borrar_obj

router = APIRouter(prefix="/entradas", tags=["entradas"], dependencies=[Depends(usuario_actual)])

def validar_datos_entradas(datos: Crear_Entrada , db: Session):
    proveedor = db.get(Proveedor, datos.id_proveedor)
    if not proveedor or not proveedor.activo:
        raise HTTPException(status_code=400, detail="El proveedor no existe o esta inactivo")

    if datos.uuid_cfdi:
        repetido = db.scalar(select(Comprobante).where(Comprobante.uuid_cfdi == datos.uuid_cfdi))
        if repetido: 
            raise HTTPException(status_code=409, detail="ya existe un comprobante con ese UUID")

    for linea in datos.lineas:
        insumo = db.get(Insumo, linea.id_insumo)
        if not insumo or not insumo.activo:
            raise HTTPException(status_code=400, detail=f"el insumo {linea.id_insumo} no existe o esta inactivo")

@router.post("", status_code=201, dependencies=[Depends(require_roles("administrador", "administrativo"))])
def crear(datos:Crear_Entrada, request: Request, usuario: Usuario = Depends(usuario_actual), db: Session = Depends(get_db)):
    validar_datos_entradas(datos, db)
    comprobante = Comprobante(
        **datos.model_dump(include={
            "tipo_comprobante", "id_proveedor", "uuid_cfdi", "folio",
            "fecha_emision", "monto_subtotal", "monto_impuesto", "monto_total",
            "metodo_pago", "ubicacion_original_fisico", "notas",
        }),
        id_usuario_registro=usuario.id_usuario,
    )
    db.add(comprobante)
    db.flush()

    entrada = Entrada(
        id_comprobante=comprobante.id_comprobante,
        fecha_entrega=datos.fecha_entrega,
        observaciones=datos.observaciones,
        id_usuario_registro=usuario.id_usuario,
    )
    db.add(entrada)
    db.flush()

    for linea in datos.lineas:
        db.add(DetalleEntrada(
            id_entrada=entrada.id_entrada,
            id_insumo=linea.id_insumo,
            cantidad=linea.cantidad,
            costo_unitario=linea.costo_unitario,
        ))
    db.add(Bitacora(
        id_usuario=usuario.id_usuario,
        accion="crear_entrada",
        tabla_afectada="entradas",
        id_registro_afectado=entrada.id_entrada,
        valor_nuevo={"folio": comprobante.folio, "lineas": len(datos.lineas)},
        ip_origen=request.client.host,
    ))
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code = 409, detail = "el comprobante ya existe")
    return {
        "id_entrada": entrada.id_entrada,
        "id_comprobante": comprobante.id_comprobante,
        "validacion": entrada.validacion,
    }


@router.get("", response_model=Pagina_Entrada)
def listar(
    q: str | None = Query(default=None, max_length=100),
    id_proveedor: int | None = None,
    validacion: bool | None = None,
    desde: date | None = None,
    hasta: date | None = None,
    pagina: int = Query(default=1, ge=1),
    por_pagina: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    consulta = (
        select(
            Entrada.id_entrada,
            Comprobante.folio,
            Entrada.fecha_entrega,
            Proveedor.nombre_comercial.label("proveedor"),
            func.count(DetalleEntrada.id_insumo).label("num_insumos"),
            Comprobante.monto_total.label("total"),
            Usuario.nombre.label("registro"),
            Entrada.validacion,
        )
        .join(Comprobante, Entrada.id_comprobante == Comprobante.id_comprobante)
        .join(Proveedor, Comprobante.id_proveedor == Proveedor.id_proveedor)
        .join(Usuario, Entrada.id_usuario_registro == Usuario.id_usuario)
        .outerjoin(DetalleEntrada, DetalleEntrada.id_entrada == Entrada.id_entrada)
        .group_by(Entrada.id_entrada, Comprobante.id_comprobante, Proveedor.id_proveedor, Usuario.id_usuario)
    )

    if q:
        patron = f"%{q.strip()}%"
        consulta = consulta.where(or_(Comprobante.folio.ilike(patron), Proveedor.nombre_comercial.ilike(patron)))
    if id_proveedor is not None:
        consulta = consulta.where(Comprobante.id_proveedor == id_proveedor)
    if validacion is not None:
        consulta = consulta.where(Entrada.validacion == validacion)
    if desde:
        consulta = consulta.where(Entrada.fecha_entrega >= desde)
    if hasta:
        consulta = consulta.where(Entrada.fecha_entrega <= hasta)

    total = db.scalar(select(func.count()).select_from(consulta.subquery()))

    filas = db.execute(
        consulta.order_by(Entrada.id_entrada.desc())
        .offset((pagina - 1) * por_pagina)
        .limit(por_pagina)
    ).all()

    items = [dict(fila._mapping) for fila in filas]
    return {"items": items, "total": total}


@router.get("/{id_entrada}", response_model=Salida_Detalle_Entrada)
def detalle(id_entrada: int, db: Session = Depends(get_db)):
    consulta = (
        select(
            Entrada.id_entrada,
            Entrada.id_comprobante,
            Comprobante.folio,
            Comprobante.tipo_comprobante,
            Comprobante.uuid_cfdi,
            Comprobante.fecha_emision,
            Comprobante.monto_subtotal,
            Comprobante.monto_impuesto,
            Comprobante.monto_total,
            Comprobante.metodo_pago,
            Comprobante.ubicacion_original_fisico,
            Comprobante.notas,
            Entrada.fecha_entrega,
            Entrada.observaciones,
            Proveedor.nombre_comercial.label("proveedor"),
            Usuario.nombre.label("registro"),
            Entrada.validacion,
        )
        .join(Comprobante, Entrada.id_comprobante == Comprobante.id_comprobante)
        .join(Proveedor, Comprobante.id_proveedor == Proveedor.id_proveedor)
        .join(Usuario, Entrada.id_usuario_registro == Usuario.id_usuario)
        .where(Entrada.id_entrada == id_entrada)
    )
    fila = db.execute(consulta).first()

    if fila is None:
        raise HTTPException(status_code=404, detail="La entrada no existe o no se encontró")

    filas_lineas = db.execute(
        select(
            DetalleEntrada.id_insumo,
            Insumo.nombre.label("nombre"),
            DetalleEntrada.cantidad,
            DetalleEntrada.costo_unitario,
            (DetalleEntrada.cantidad * DetalleEntrada.costo_unitario).label("subtotal"),
        )
        .join(Insumo, DetalleEntrada.id_insumo == Insumo.id_insumo)
        .where(DetalleEntrada.id_entrada == id_entrada)
    ).all()

    datos = dict(fila._mapping)
    datos["lineas"] = [dict(f._mapping) for f in filas_lineas]
    return datos

@router.post("/{id_entrada}/validar", dependencies=[Depends(require_roles("administrador", "administrativo"))])
def validar(id_entrada: int, request: Request, usuario: Usuario = Depends(usuario_actual), db: Session = Depends(get_db)):
    entrada = db.get(Entrada, id_entrada)
    rol = db.get(Rol, usuario.id_rol)
    if not entrada:
        raise HTTPException(status_code=404, detail="entrada no encontrada")
    if entrada.validacion:
        raise HTTPException(status_code=409, detail="la entrada ya fue validada")
    if entrada.id_usuario_registro == usuario.id_usuario and rol.nombre != "administrador":
        raise HTTPException(status_code=403, detail="no puedes validar una entrada que tu mismo registraste")

    lineas = db.scalars(select(DetalleEntrada).where(DetalleEntrada.id_entrada == id_entrada)).all()

    for linea in lineas:
        insumo = db.get(Insumo, linea.id_insumo, with_for_update=True)
        anterior = insumo.existencia_actual
        insumo.existencia_actual = anterior + linea.cantidad
        db.add(Movimiento(
            tipo = "entrada",
            id_insumo = linea.id_insumo,
            cantidad = linea.cantidad,
            existencia_anterior = anterior,
            existencia_nueva = insumo.existencia_actual,
            id_entrada = entrada.id_entrada,
            id_usuario = usuario.id_usuario
        ))

    entrada.validacion = True
    entrada.id_usuario_validacion = usuario.id_usuario
    entrada.fecha_validacion = datetime.now()

    db.add(Bitacora(
        id_usuario = usuario.id_usuario,
        accion = "validar_entrada",
        tabla_afectada = "entradas",
        id_registro_afectado = entrada.id_entrada,
        valor_anterior = "validacion=False",
        valor_nuevo = "validacion=True",
        ip_origen = request.client.host,
    ))

    db.commit()
    return {"id_entrada": entrada.id_entrada, "validacion": entrada.validacion}

@router.post("/{id_entrada}/cancelar", dependencies=[Depends(require_roles("administrador", "administrativo"))])
def cancelar(id_entrada: int, request: Request, usuario: Usuario = Depends(usuario_actual), db: Session = Depends(get_db)):
    entrada = db.get(Entrada, id_entrada, with_for_update=True)
    if not entrada:
        raise HTTPException(status_code=404, detail="entrada no encontrada")
    if entrada.validacion:
        raise HTTPException(status_code=409, detail="no se puede cancelar una entrada ya validada")

    id_comprobante = entrada.id_comprobante

    # rutas de MinIO, guardadas antes de borrar las filas
    rutas = db.scalars(
        select(Archivo.ruta_minio).where(Archivo.id_comprobante == id_comprobante)
    ).all()

    # primero los hijos, al final el comprobante
    db.execute(delete(Archivo).where(Archivo.id_comprobante == id_comprobante))
    db.execute(delete(DetalleEntrada).where(DetalleEntrada.id_entrada == id_entrada))
    db.execute(delete(Entrada).where(Entrada.id_entrada == id_entrada))
    db.execute(delete(Comprobante).where(Comprobante.id_comprobante == id_comprobante))

    db.add(Bitacora(
        id_usuario = usuario.id_usuario,
        accion = "cancelar_entrada",
        tabla_afectada = "entradas",
        id_registro_afectado = id_entrada,
        valor_anterior = "pendiente",
        valor_nuevo = "eliminada",
        ip_origen = request.client.host,
    ))

    db.commit()

    # solo después del commit: si la base falla, los archivos siguen intactos
    for ruta in rutas:
        try:
            borrar_obj(ruta)
        except Exception:
            pass

    return {"id_entrada": id_entrada, "cancelar": True}