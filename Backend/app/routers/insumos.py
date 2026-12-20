from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.dependencias import get_db, usuario_actual, require_roles
from app.models.insumo import Insumo
from app.schemas.insumo import Salida_Insumo, Editar_Insumo, Crear_Insumo, Pagina_Insumo
from app.models.categoria import Categoria
from app.models.unidad import Unidad
from fastapi import Query
from sqlalchemy import func, or_

router = APIRouter(prefix="/insumos", tags=["insumos"], dependencies=[Depends(usuario_actual)])

def validar_relaciones(db: Session, id_categoria: int | None, id_unidad: int | None):
    if id_categoria is not None:
        categoria = db.get(Categoria, id_categoria)
        if not categoria or not categoria.activo:
            raise HTTPException(status_code=400, detail="La categoría no existe o está inactiva")
    if id_unidad is not None:
        unidad = db.get(Unidad, id_unidad)
        if not unidad or not unidad.activo:
            raise HTTPException(status_code=400, detail="La unidad no existe o está inactiva")

    

@router.get("", response_model=Pagina_Insumo)
def listar(
    q: str | None = Query(default=None, max_length=100),
    id_categoria: int | None = None,
    activo: bool | None = True,
    stock_bajo: bool = False,
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db),
):
    consulta = select(Insumo)

    if q:
        patron = f"%{q.strip()}%"
        consulta = consulta.where(or_(Insumo.nombre.ilike(patron), Insumo.codigo.ilike(patron)))
    if id_categoria is not None:
        consulta = consulta.where(Insumo.id_categoria == id_categoria)
    if activo is not None:
        consulta = consulta.where(Insumo.activo == activo)
    if stock_bajo:
        consulta = consulta.where(Insumo.existencia_actual <= Insumo.stock_minimo)

    total = db.scalar(select(func.count()).select_from(consulta.subquery()))
    items = db.scalars(consulta.order_by(Insumo.nombre, Insumo.id_insumo).limit(limit).offset(offset)).all()

    return {"items": items, "total": total}
@router.get("/{id_insumo}", response_model=Salida_Insumo)

def obtener(id_insumo: int, db: Session = Depends(get_db)):
    insumo = db.get(Insumo, id_insumo)
    if not insumo:
        raise HTTPException(status_code=404, detail="no se encontro el insumo")
    return insumo

@router.post("", response_model=Salida_Insumo, status_code=201, dependencies=[Depends(require_roles("administrador", "administrativo"))])
def crear(datos: Crear_Insumo, db: Session = Depends(get_db)):
    datos.codigo = datos.codigo.strip() or None if datos.codigo else None
    validar_relaciones(db, datos.id_categoria, datos.id_unidad)
    existente = db.scalar(select(Insumo).where(Insumo.nombre == datos.nombre))
    if existente:
        raise HTTPException(status_code=409, detail="Ya existe un insumo con ese nombre")

    if datos.stock_maximo is not None and datos.stock_maximo < datos.stock_minimo:
        raise HTTPException(status_code=400, detail="El stock máximo no puede ser menor que el mínimo")

    if datos.codigo:
        repetido = db.scalar(select(Insumo).where(Insumo.codigo == datos.codigo))
        if repetido:
            raise HTTPException(status_code=409, detail="Ya existe un insumo con ese código")

    insumo = Insumo(**datos.model_dump())
    db.add(insumo)
    db.commit()
    db.refresh(insumo)
    return insumo

@router.put("/{id_insumo}", response_model=Salida_Insumo, dependencies=[Depends(require_roles("administrador", "administrativo"))])

def editar(id_insumo: int, datos: Editar_Insumo, db: Session = Depends(get_db)):
    insumo = db.get(Insumo, id_insumo)
    if not insumo:
        raise HTTPException(status_code=404, detail="insumo no encontrado")

    if datos.codigo is not None:
        datos.codigo = datos.codigo.strip() or None

    validar_relaciones(db, datos.id_categoria, datos.id_unidad)

    if datos.codigo:
        repetido = db.scalar(select(Insumo).where(
            Insumo.codigo == datos.codigo,
            Insumo.id_insumo != id_insumo,
        ))

        if repetido:
            raise HTTPException(status_code=409, detail="Ya existe un insumo con ese código")

    minimo = datos.stock_minimo if datos.stock_minimo is not None else insumo.stock_minimo
    maximo = datos.stock_maximo if datos.stock_maximo is not None else insumo.stock_maximo
    if maximo is not None and maximo < minimo:
        raise HTTPException(status_code=400, detail="El stock máximo no puede ser menor que el mínimo")

    nuevo_nombre = datos.nombre
    if nuevo_nombre:
        repetida = db.scalar(select(Insumo).where(
            Insumo.nombre == nuevo_nombre,
            Insumo.id_insumo != id_insumo,
        ))
        if repetida:
            raise HTTPException(status_code=409, detail="Ya existe un insumo con ese nombre")

    for campo, valor in datos.model_dump(exclude_unset=True).items():
        setattr(insumo, campo, valor)

    db.commit()
    db.refresh(insumo)
    return insumo

@router.delete("/{id_insumo}", status_code=204, dependencies=[Depends(require_roles("administrador", "administrativo"))])

def desactivar(id_insumo: int, db: Session = Depends(get_db)):
    insumo = db.get(Insumo, id_insumo)

    if not insumo:
        raise HTTPException(status_code=404, detail="insumo no encontrado")
    
    insumo.activo = False

    db.commit()
