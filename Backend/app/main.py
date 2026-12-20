from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.orm import Session

import time
from contextlib import asynccontextmanager

from app.almacenamiento import asegurar_bucket
from app.dependencias import get_db
from app.routers import auth, categorias, unidades, provedores, insumos, entradas, solicitudes, departamentos, usuarios, bitacora, movimientos, reportes, inventario_fisico, archivos

@asynccontextmanager
async def lifespan(app: FastAPI):
    for intento in range(1, 11):
        try:
            asegurar_bucket()
            print("Bucket de archivos listo")
            break
        except Exception as e:
            print(f"MinIO no disponible (intento {intento}/10): {e}")
            time.sleep(3)
    yield

app = FastAPI(title="SICIC Insumos", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials = True,
    allow_methods = ["*"],
    allow_headers = ["*"],
)

app.include_router(auth.router)
app.include_router(categorias.router)
app.include_router(unidades.router)
app.include_router(provedores.router)
app.include_router(insumos.router)
app.include_router(entradas.router)
app.include_router(solicitudes.router)
app.include_router(departamentos.router)
app.include_router(usuarios.router)
app.include_router(bitacora.router)
app.include_router(movimientos.router)
app.include_router(reportes.router)
app.include_router(inventario_fisico.router)
app.include_router(archivos.router)


@app.get("/salud")
def salud():
    return {"estado": "ok"}


@app.get("/salud/db")
def salud_db(db: Session = Depends(get_db)):
    db.execute(text("SELECT 1"))
    return {"estado": "ok"} 