from fastapi import Depends, FastAPI
from sqlalchemy import text
from sqlalchemy.orm import Session


from app.routers import categorias
from app.dependencias import get_db
from app.routers import auth, categorias, unidades, provedores, insumos, entradas

app = FastAPI(title="SICIC Insumos")
app.include_router(auth.router)
app.include_router(categorias.router)
app.include_router(unidades.router)
app.include_router(provedores.router)
app.include_router(insumos.router)
app.include_router(entradas.router)

@app.get("/salud")
def salud():
    return {"estado": "ok"}


@app.get("/salud/db")
def salud_db(db: Session = Depends(get_db)):
    db.execute(text("SELECT 1"))
    return {"estado": "ok"} 