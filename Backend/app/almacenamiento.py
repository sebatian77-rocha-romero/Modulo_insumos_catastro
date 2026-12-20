import io
from minio import Minio
from minio.error import S3Error
from app.config import settings


minio_endpoint = settings.minio_endpoint
minio_access_key = settings.minio_access_key
minio_secret_key = settings.minio_secret_key
minio_bucket = settings.minio_bucket
minio_secure = settings.minio_secure

cliente = Minio(
    endpoint=minio_endpoint,
    access_key=minio_access_key,
    secret_key=minio_secret_key,
    secure=minio_secure
)

"""asegura que el bucket en minio exista y si no  existe lo crea"""
def asegurar_bucket():
    if cliente.bucket_exists(minio_bucket):
        return False
    else:
        cliente.make_bucket(minio_bucket)
        return True

def subir_obj(ruta: str, datos: bytes, tipo: str):
    try: 
        cliente.put_object(
            minio_bucket,
            ruta,
            io.BytesIO(datos),
            length=len(datos),
            content_type=(tipo)
        )
    except S3Error as e:
        print("Error al subir el objeto:", e)
        raise e

def descargar_obj(ruta: str) -> bytes:
    try:
        response = cliente.get_object(minio_bucket, ruta)
        respuesta = response.read()
        response.close()
        response.release_conn()
        return respuesta
    except S3Error as e:
        print("Error al descargar el objeto:", e)
        raise e
    finally:
        if 'response' in locals():
            response.close()
            response.release_conn()

def borrar_obj(ruta: str):
    try:
        cliente.remove_object(minio_bucket, ruta)
    except S3Error as e:
        print("Error al borrar el objeto:", e)
        raise e