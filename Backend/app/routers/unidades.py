from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.dependencias import get_db, usuario_actual, require_roles
from app.models.unidad import Unidad
from app.schemas.unidad import Salida_Unidad, Editar_Unidad, Crear_Unidad

router = APIRouter(prefix="/unidades", tags=["unidades"], dependencies=[Depends(usuario_actual)])

@router.get("", response_model=list[Salida_Unidad])

def listar(db: Session = Depends(get_db)):
    return db.scalars(select(Unidad).order_by(Unidad.nombre)).all()

@router.get("/{id_unidad}", response_model=Salida_Unidad)

def obtener(id_unidad: int, db: Session = Depends(get_db)):
    unidad = db.get(Unidad, id_unidad)
    if not unidad:
        raise HTTPException(status_code=404, detail="no se encontro la unidad")
    return unidad

@router.post("", response_model=Salida_Unidad, status_code=201, dependencies=[Depends(require_roles("administrador", "administrativo"))])
def crear(datos: Crear_Unidad, db: Session = Depends(get_db)):
    existente = db.scalar(select(Unidad).where(Unidad.nombre== datos.nombre))
    if existente:
        raise HTTPException(status_code=409, detail="Ya existe una unidad con ese nombre")

    unidad = Unidad(**datos.model_dump())
    db.add(unidad)
    db.commit()
    db.refresh(unidad)
    return unidad

@router.put("/{id_unidad}", response_model=Salida_Unidad, dependencies=[Depends(require_roles("administrador", "administrativo"))])

def editar(id_unidad: int, datos: Editar_Unidad, db: Session = Depends(get_db)):
    unidad = db.get(Unidad, id_unidad)
    if not unidad:
        raise HTTPException(status_code=404, detail="unidad no encontrada")

    nuevo_nombre = datos.nombre
    if nuevo_nombre:
        repetida = db.scalar(select(Unidad).where(
            Unidad.nombre == nuevo_nombre,
            Unidad.id_unidad != id_unidad,
        ))
        if repetida:
            raise HTTPException(status_code=409, detail="Ya existe una unidad con ese nombre")

    for campo, valor in datos.model_dump(exclude_unset=True).items():
        setattr(unidad, campo, valor)

    db.commit()
    db.refresh(unidad)
    return unidad

@router.delete("/{id_unidad}", status_code=204, dependencies=[Depends(require_roles("administrador", "administrativo"))])

def desactivar(id_unidad: int, db: Session = Depends(get_db)):
    unidad = db.get(Unidad, id_unidad)

    if not unidad:
        raise HTTPException(status_code=404, detail="unidad no encontrada")
    
    unidad.activo = False

    db.commit()