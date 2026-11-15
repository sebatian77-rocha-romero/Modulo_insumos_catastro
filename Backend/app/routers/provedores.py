from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.dependencias import get_db, usuario_actual, require_roles
from app.models.proveedor import Proveedor
from app.schemas.proveedor import Salida_Proveedor, Editar_Proveedor, Crear_Proveedor

router = APIRouter(prefix="/proveedores", tags=["proveedores"], dependencies=[Depends(usuario_actual)])

@router.get("", response_model=list[Salida_Proveedor])

def listar(db: Session = Depends(get_db)):
    return db.scalars(select(Proveedor).order_by(Proveedor.razon_social)).all()

@router.get("/{id_proveedor}", response_model=Salida_Proveedor)

def obtener(id_proveedor: int, db: Session = Depends(get_db)):
    proveedor = db.get(Proveedor, id_proveedor)
    if not proveedor:
        raise HTTPException(status_code=404, detail="no se encontro al proveedor")
    return proveedor

@router.post("", response_model=Salida_Proveedor, status_code=201, dependencies=[Depends(require_roles("administrador", "administrativo"))])
def crear(datos: Crear_Proveedor, db: Session = Depends(get_db)):
    datos.rfc = datos.rfc.strip().upper()
    existente = db.scalar(select(Proveedor).where(Proveedor.rfc == datos.rfc))
    if existente:
        raise HTTPException(status_code=409, detail="Ya existe un proveedor con ese nombre")

    proveedor = Proveedor(**datos.model_dump())
    db.add(proveedor)
    db.commit()
    db.refresh(proveedor)
    return proveedor

@router.put("/{id_proveedor}", response_model=Salida_Proveedor, dependencies=[Depends(require_roles("administrador", "administrativo"))])

def editar(id_proveedor: int, datos: Editar_Proveedor, db: Session = Depends(get_db)):
    proveedor = db.get(Proveedor, id_proveedor)
    if not proveedor:
        raise HTTPException(status_code=404, detail="proveedor no encontrado")

    nuevo_rfc = datos.rfc
    if nuevo_rfc:
        repetida = db.scalar(select(Proveedor).where(
            Proveedor.rfc == nuevo_rfc,
            Proveedor.id_proveedor != id_proveedor,
        ))
        if repetida:
            raise HTTPException(status_code=409, detail="Ya existe un proveedor con ese nombre")

    for campo, valor in datos.model_dump(exclude_unset=True).items():
        setattr(proveedor, campo, valor)

    db.commit()
    db.refresh(proveedor)
    return proveedor

@router.delete("/{id_proveedor}", status_code=204, dependencies=[Depends(require_roles("administrador", "administrativo"))])

def desactivar(id_proveedor: int, db: Session = Depends(get_db)):
    proveedor = db.get(Proveedor, id_proveedor)

    if not proveedor:
        raise HTTPException(status_code=404, detail="proveedor no encontrada")
    
    proveedor.activo = False

    db.commit()