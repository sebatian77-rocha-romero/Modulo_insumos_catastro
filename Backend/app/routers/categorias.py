from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.dependencias import get_db, usuario_actual, require_roles
from app.models.categoria import Categoria
from app.schemas.categoria import Salida_Categoria, Editar_Categoria, Crear_Categoria

router = APIRouter(prefix="/categorias", tags=["categorias"], dependencies=[Depends(usuario_actual)])

@router.get("", response_model=list[Salida_Categoria])

def listar(db: Session = Depends(get_db)):
    return db.scalars(select(Categoria).order_by(Categoria.nom_categoria)).all()

@router.get("/{id_categoria}", response_model=Salida_Categoria)

def obtener(id_categoria: int, db: Session = Depends(get_db)):
    categoria = db.get(Categoria, id_categoria)
    if not categoria:
        raise HTTPException(status_code=404, detail="no se encontro la categoria")
    return categoria

@router.post("", response_model=Salida_Categoria, status_code=201, dependencies=[Depends(require_roles("administrador", "administrativo"))])
def crear(datos: Crear_Categoria, db: Session = Depends(get_db)):
    existente = db.scalar(select(Categoria).where(Categoria.nom_categoria == datos.nom_categoria))
    if existente:
        raise HTTPException(status_code=409, detail="Ya existe una categoría con ese nombre")

    categoria = Categoria(**datos.model_dump())
    db.add(categoria)
    db.commit()
    db.refresh(categoria)
    return categoria

@router.put("/{id_categoria}", response_model=Salida_Categoria, dependencies=[Depends(require_roles("administrador", "administrativo"))])

def editar(id_categoria: int, datos: Editar_Categoria, db: Session = Depends(get_db)):
    categoria = db.get(Categoria, id_categoria)
    if not categoria:
        raise HTTPException(status_code=404, detail="Categoría no encontrada")

    for campo, valor in datos.model_dump(exclude_unset=True).items():
        setattr(categoria, campo, valor)

    db.commit()
    db.refresh(categoria)
    return categoria

@router.delete("/{id_categoria}", status_code=204, dependencies=[Depends(require_roles("administrador", "administrativo"))])

def desactivar(id_categoria: int, db: Session = Depends(get_db)):
    categoria = db.get(Categoria, id_categoria)

    if not categoria:
        raise HTTPException(status_code=404, detail="Categoría no encontrada")
    
    categoria.activo = False

    db.commit()