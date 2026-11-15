from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from app.dependencias import get_db, usuario_actual, require_roles
from app.models.insumo import Insumo
from app.schemas.entrada import Linea_Entrada, Crear_Entrada
from app.models.proveedor import Proveedor
from app.models.comprobante import Comprobante
from app.models.usuario import Usuario
from app.models.detalle_entrada import DetalleEntrada
from app.models.entrada import Entrada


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
def crear(datos:Crear_Entrada, usuario: Usuario = Depends(usuario_actual), db: Session = Depends(get_db)):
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
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code = 409, detail = "el comprobante ya existe")
    return {"id_entrada": entrada.id_entrada, "validacion": entrada.validacion}