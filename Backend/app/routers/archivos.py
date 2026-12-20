import hashlib
import os
import uuid
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, Request
from minio.error import S3Error
from sqlalchemy.orm import Session
from urllib.parse import quote
from fastapi.responses import Response
from sqlalchemy import select


from app.models.archivo import Archivo
from app.models.comprobante import Comprobante
from app.models.solicitudes import Solicitud
from app.models.entrada import Entrada
from app.models.rol import Rol
from app.models.bitacora import Bitacora
from app.dependencias import get_db, usuario_actual
from app.almacenamiento import subir_obj, borrar_obj, descargar_obj

router = APIRouter(prefix="/archivos", tags=["archivos"])

max_bytes = 10 * 1024 * 1024 #10 MB
roles_pueden_subir = {"administrador", "administrativo"}

roles_ven = {"administrador", "administrativo", "supervisor"}

archivos_permitidos = {
    ".xml":  ("xml", "application/xml"),
    ".xlsx": ("excel", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"),
    ".pdf":  ("pdf", "application/pdf"),
    ".jpg":  ("imagen", "image/jpeg"),
    ".jpeg": ("imagen", "image/jpeg"),
    ".png":  ("imagen", "image/png"),
}

def destino_bitacora(db: Session, id_comprobante: int | None, id_solicitud: int | None, id_archivo: int):
    if id_comprobante is not None:
        id_entrada = db.scalar(select(Entrada.id_entrada).where(Entrada.id_comprobante == id_comprobante))
        if id_entrada is not None:
            return "entradas", id_entrada
    if id_solicitud is not None:
        return "solicitudes", id_solicitud
    return "archivos", id_archivo

@router.post("", status_code=201)
def subir_archivo(
    request: Request,
    archivo: UploadFile = File(...),
    id_comprobante: int | None = Form(None),
    id_solicitud: int | None = Form(None),
    db: Session = Depends(get_db),
    usuario=Depends(usuario_actual),
):
    #rol
    rol = db.get(Rol, usuario.id_rol)
    if rol.nombre not in roles_pueden_subir:
        raise HTTPException(403, "no tienes accesos para subir archivos")

    #origen y comprueba que exista
    if (id_comprobante is None) == (id_solicitud is None):
        raise HTTPException(400, "indica solamente uno: id_comprobante o id_solicitud")
    if id_comprobante is not None:
        if db.get(Comprobante, id_comprobante) is None:
            raise HTTPException(404, "El comprobante no existe")
        carpeta = f"comprobantes/{id_comprobante}"
    else:
        if db.get(Solicitud, id_solicitud) is None:
            raise HTTPException(404, "La solicitud no existe")
        carpeta = f"solicitudes/{id_solicitud}"

    #tipo de archivos permitidos
    ext = os.path.splitext(archivo.filename)[1].lower()
    if ext not in archivos_permitidos:
        raise HTTPException(400, f"tipo de archivo no permitido: {ext}")
    tipo, content_type = archivos_permitidos[ext]

    #lee los tamaños por bytes para evitar excesos
    datos = archivo.file.read(max_bytes + 1)
    if not datos:
        raise HTTPException(400, "archivo vacío")
    if len(datos) > max_bytes:
        raise HTTPException(413, "el archivo supero el limite de 10 mb")
    
    #ruta unica de minio
    ruta = f"{carpeta}/{uuid.uuid4()}{ext}"

    #sube y leugo guarda en el registro
    try:
        subir_obj(ruta, datos, content_type)
    except Exception:
        raise HTTPException(
            status_code=503,
            detail="El almacén de archivos no está disponible. Intenta de nuevo en unos minutos.",
        )

    try:
        nuevo_archivo = Archivo(
            id_comprobante = id_comprobante,
            id_solicitud = id_solicitud,
            id_usuario_subio = usuario.id_usuario,
            tipo = tipo,
            nombre_original = archivo.filename,
            ruta_minio = ruta,
            tamano_bytes = len(datos),
            hash_sha256 = hashlib.sha256(datos).hexdigest()
        )
        db.add(nuevo_archivo)
        db.flush()  # para obtener el id_archivo generado
        tabla_afectada, id_registro_afectado = destino_bitacora(
            db, nuevo_archivo.id_comprobante, nuevo_archivo.id_solicitud, nuevo_archivo.id_archivo
        )
        db.add(Bitacora(   #adapta los campos al modelo de bitacora
            id_usuario = usuario.id_usuario,
            accion = "subir_archivo",
            tabla_afectada = tabla_afectada,
            id_registro_afectado = id_registro_afectado,
            valor_nuevo = {
                "id_archivo": nuevo_archivo.id_archivo,
                "nombre": nuevo_archivo.nombre_original,
                "tipo": tipo,
                "bytes": len(datos),
            },
            ip_origen = request.client.host,
        ))
        db.commit()
    except Exception:
        db.rollback()
        borrar_obj(ruta) # no dejar archivos sin uso en minio
        raise
    return {
        "id_archivo": nuevo_archivo.id_archivo,
        "tipo": tipo,
        "nombre_original": nuevo_archivo.nombre_original,
        "tamano_bytes": nuevo_archivo.tamano_bytes,
        "hash_sha256": nuevo_archivo.hash_sha256,
    }

@router.get("")
def listar_archivos(
    id_comprobante: int | None = None,
    id_solicitud: int | None = None,
    db: Session = Depends(get_db),
    usuario=Depends(usuario_actual),
):
    rol = db.get(Rol, usuario.id_rol)
    if rol.nombre not in roles_ven:
        raise HTTPException(403, "no tienes acceso a los archivos")

    if (id_comprobante is None) == (id_solicitud is None):
        raise HTTPException(400, "indica solamente uno: id_comprobante o id_solicitud")

    consulta = select(Archivo)
    if id_comprobante is not None:
        consulta = consulta.where(Archivo.id_comprobante == id_comprobante)
    else:
        consulta = consulta.where(Archivo.id_solicitud == id_solicitud)
    consulta = consulta.order_by(Archivo.fecha_subida.desc())

    archivos = db.scalars(consulta).all()
    return [
        {
            "id_archivo": a.id_archivo,
            "tipo": a.tipo,
            "nombre_original": a.nombre_original,
            "tamano_bytes": a.tamano_bytes,
            "fecha_subida": a.fecha_subida,
            "id_usuario_subio": a.id_usuario_subio,
        }
        for a in archivos
    ]


@router.get("/{id_archivo}")
def obtener_archivo(id_archivo: int, db: Session = Depends(get_db), usuario=Depends(usuario_actual)):
    archivo = db.get(Archivo, id_archivo)
    if not archivo:
        raise HTTPException(404, "archivo no encontrado")

    rol = db.get(Rol, usuario.id_rol)
    if rol.nombre not in roles_ven:
        raise HTTPException(403, "no tienes acceso a este archivo")
    return {
        "id_archivo": archivo.id_archivo,
        "tipo": archivo.tipo,
        "nombre_original": archivo.nombre_original,
        "tamano_bytes": archivo.tamano_bytes,
        "hash_sha256": archivo.hash_sha256,
        "id_comprobante": archivo.id_comprobante,
        "id_solicitud": archivo.id_solicitud,
        "id_usuario_subio": archivo.id_usuario_subio,
        "fecha_subida": archivo.fecha_subida,
    }


@router.get("/{id_archivo}/descargar")
def descargar(request: Request, id_archivo: int, db: Session = Depends(get_db), usuario=Depends(usuario_actual)):
    archivo = db.get(Archivo, id_archivo)
    if not archivo:
        raise HTTPException(404, "archivo no encontrado")

    rol = db.get(Rol, usuario.id_rol)
    if rol.nombre not in roles_ven:
        raise HTTPException(403, "no tienes acceso a este archivo")

    try:
        datos = descargar_obj(archivo.ruta_minio)
    except S3Error:
        raise HTTPException(502, "No se pudo descargar el archivo del almacenamiento")

    tabla_afectada, id_registro_afectado = destino_bitacora(
        db, archivo.id_comprobante, archivo.id_solicitud, archivo.id_archivo
    )
    db.add(Bitacora(
        id_usuario = usuario.id_usuario,
        accion = "descargar_archivo",
        tabla_afectada = tabla_afectada,
        id_registro_afectado = id_registro_afectado,
        valor_nuevo = {
            "id_archivo": archivo.id_archivo,
            "nombre": archivo.nombre_original,
            "tipo": archivo.tipo,
        },
        ip_origen = request.client.host,
    ))
    db.commit()

    return Response(
        content=datos,
        media_type="application/octet-stream",
        headers={"Content-Disposition": f"attachment; filename*=UTF-8''{quote(archivo.nombre_original)}"},
    )

