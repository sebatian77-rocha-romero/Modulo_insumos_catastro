from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.orm import Session


from app.routers import categorias
from app.dependencias import get_db
from app.routers import auth, categorias, unidades, provedores, insumos, entradas, solicitudes

app = FastAPI(title="SICIC Insumos")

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

@app.get("/salud")
def salud():
    return {"estado": "ok"}


@app.get("/salud/db")
def salud_db(db: Session = Depends(get_db)):
    db.execute(text("SELECT 1"))
    return {"estado": "ok"} 