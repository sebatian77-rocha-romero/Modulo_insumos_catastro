from datetime import date, timedelta
from io import BytesIO

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy import select, func
from sqlalchemy.orm import Session

from app.dependencias import get_db, usuario_actual
from app.models.insumo import Insumo
from app.models.categoria import Categoria           
from app.models.unidad import Unidad                   
from app.models.movimientos import Movimiento
from app.models.solicitudes import Solicitud
from app.models.departamento import Departamento
from app.models.entrada import Entrada                 # AJUSTA: copia de entradas.py
from app.models.detalle_entrada import DetalleEntrada  # AJUSTA
from app.models.comprobante import Comprobante         # AJUSTA
from app.models.proveedor import Proveedor             # AJUSTA

router = APIRouter(prefix="/reportes", tags=["reportes"], dependencies=[Depends(usuario_actual)])

MESES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"]


def estado_texto(existencia, minimo):
    if existencia <= 0:
        return "Sin stock"
    if minimo > 0 and existencia <= minimo:
        return "Stock bajo"
    return "Disponible"


# ---------- los 4 reportes: cada uno devuelve (título, columnas, filas) ----------
def rep_existencias(db, desde, hasta):
    filas = db.execute(
        select(Insumo, Categoria.nom_categoria, Unidad.abreviatura)
        .join(Categoria, Categoria.id_categoria == Insumo.id_categoria)
        .join(Unidad, Unidad.id_unidad == Insumo.id_unidad)
        .where(Insumo.activo.is_(True)).order_by(Insumo.nombre)
    ).all()
    return ("Existencias actuales",
            ["Código", "Nombre", "Categoría", "Existencia", "Unidad", "Mínimo", "Estado"],
            [[i.codigo or "—", i.nombre, cat, int(i.existencia_actual), uni, int(i.stock_minimo or 0),
              estado_texto(int(i.existencia_actual), int(i.stock_minimo or 0))] for i, cat, uni in filas])


def rep_entradas(db, desde, hasta):
    total = func.coalesce(func.sum(DetalleEntrada.cantidad * DetalleEntrada.costo_unitario), 0)
    filas = db.execute(
        select(Entrada.fecha_entrega, Proveedor.nombre_comercial, Comprobante.folio,
               func.count(DetalleEntrada.id_insumo), total, Entrada.validacion)
        .select_from(Entrada)
        .join(Comprobante, Comprobante.id_comprobante == Entrada.id_comprobante)
        .join(Proveedor, Proveedor.id_proveedor == Comprobante.id_proveedor)
        .outerjoin(DetalleEntrada, DetalleEntrada.id_entrada == Entrada.id_entrada)
        .where(Entrada.fecha_entrega >= desde, Entrada.fecha_entrega <= hasta)
        .group_by(Entrada.id_entrada, Entrada.fecha_entrega, Proveedor.nombre_comercial,
                  Comprobante.folio, Entrada.validacion)
        .order_by(Entrada.fecha_entrega.desc(), Proveedor.nombre_comercial)
    ).all()
    return ("Entradas por periodo",
            ["Fecha de entrega", "Proveedor", "Comprobante", "Insumos", "Total", "Estado"],
            [[str(f), prov, fol or "Sin folio", n, f"${float(t):,.2f}", "Validada" if v else "Pendiente"]
             for f, prov, fol, n, t, v in filas])


def rep_salidas(db, desde, hasta):
    filas = db.execute(
        select(Departamento.nombre, Insumo.nombre, func.sum(Movimiento.cantidad))
        .select_from(Movimiento)
        .join(Insumo, Insumo.id_insumo == Movimiento.id_insumo)
        .join(Solicitud, Solicitud.id_solicitud == Movimiento.id_solicitud)
        .join(Departamento, Departamento.id_departamento == Solicitud.id_departamento)
        .where(Movimiento.tipo == "salida",
               func.date(Movimiento.fecha_hora) >= desde, func.date(Movimiento.fecha_hora) <= hasta)
        .group_by(Departamento.nombre, Insumo.nombre)
        .order_by(Departamento.nombre, Insumo.nombre)
    ).all()
    return ("Salidas por área", ["Área", "Insumo", "Cantidad entregada"],
            [[dep, ins, int(c)] for dep, ins, c in filas])


def rep_stock_bajo(db, desde, hasta):
    filas = db.execute(
        select(Insumo, Categoria.nom_categoria)
        .join(Categoria, Categoria.id_categoria == Insumo.id_categoria)
        .where(Insumo.activo.is_(True)).order_by(Insumo.nombre)
    ).all()
    datos = []
    for i, cat in filas:
        exist, minimo = int(i.existencia_actual), int(i.stock_minimo or 0)
        if exist <= 0 or (minimo > 0 and exist <= minimo):
            datos.append([i.codigo or "—", i.nombre, cat, exist, minimo, max(minimo - exist, 0)])
    return ("Insumos con stock bajo",
            ["Código", "Nombre", "Categoría", "Existencia", "Mínimo", "Faltante para el mínimo"], datos)


REPORTES = {
    "existencias": rep_existencias,
    "entradas": rep_entradas,
    "salidas": rep_salidas,
    "stock-bajo": rep_stock_bajo,
}


# ---------- exportadores ----------
def a_excel(titulo, columnas, filas) -> BytesIO:
    from openpyxl import Workbook
    from openpyxl.styles import Font

    libro = Workbook()
    hoja = libro.active
    hoja.title = titulo[:31]
    hoja.append(columnas)
    for celda in hoja[1]:
        celda.font = Font(bold=True)
    for fila in filas:
        hoja.append(fila)
    for col in hoja.columns:
        ancho = max(len(str(c.value if c.value is not None else "")) for c in col) + 2
        hoja.column_dimensions[col[0].column_letter].width = min(ancho, 50)
    buf = BytesIO()
    libro.save(buf)
    buf.seek(0)
    return buf


def a_pdf(titulo, columnas, filas, rango) -> BytesIO:
    from reportlab.lib import colors
    from reportlab.lib.pagesizes import letter, landscape
    from reportlab.lib.styles import getSampleStyleSheet
    from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer

    buf = BytesIO()
    doc = SimpleDocTemplate(buf, pagesize=landscape(letter), title=titulo)
    est = getSampleStyleSheet()
    cuerpo = [[str(x) for x in f] for f in filas] or [["Sin datos"] + [""] * (len(columnas) - 1)]
    tabla = Table([columnas] + cuerpo, repeatRows=1)
    tabla.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#1e3a6e")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTSIZE", (0, 0), (-1, -1), 8),
        ("GRID", (0, 0), (-1, -1), 0.25, colors.grey),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#eef3fb")]),
    ]))
    doc.build([Paragraph(titulo, est["Title"]), Paragraph(rango, est["Normal"]), Spacer(1, 12), tabla])
    buf.seek(0)
    return buf


# ---------- datos del Inicio ----------
@router.get("/resumen")
def resumen(db: Session = Depends(get_db)):
    insumos = db.execute(
        select(Insumo, Categoria.nom_categoria)
        .join(Categoria, Categoria.id_categoria == Insumo.id_categoria)
        .where(Insumo.activo.is_(True))
    ).all()

    activos, bajo, sin = len(insumos), 0, 0
    por_categoria, bajos = {}, []
    for i, cat in insumos:
        exist, minimo = int(i.existencia_actual), int(i.stock_minimo or 0)
        est = estado_texto(exist, minimo)
        if est == "Sin stock":
            sin += 1
        elif est == "Stock bajo":
            bajo += 1
        if est != "Disponible":
            bajos.append({"nombre": i.nombre, "existencia": exist, "minimo": minimo})
        c = por_categoria.setdefault(cat, {"categoria": cat, "insumos": 0, "existencia": 0})
        c["insumos"] += 1
        c["existencia"] += exist

    movs = db.execute(
        select(Movimiento, Insumo.nombre)
        .join(Insumo, Insumo.id_insumo == Movimiento.id_insumo)
        .order_by(Movimiento.fecha_hora.desc(), Movimiento.id_movimiento.desc()).limit(5)
    ).all()

    return {
        "activos": activos,
        "disponibles": activos - bajo - sin,
        "stock_bajo": bajo,
        "sin_stock": sin,
        "pendientes_entradas": db.scalar(select(func.count()).select_from(Entrada).where(Entrada.validacion.is_(False))),
        "pendientes_solicitudes": db.scalar(select(func.count()).select_from(Solicitud).where(Solicitud.estado == "pendiente")),
        "por_categoria": sorted(por_categoria.values(), key=lambda c: c["categoria"]),
        "bajos": sorted(bajos, key=lambda b: b["existencia"] - b["minimo"])[:5],
        "movimientos": [{"tipo": m.tipo, "insumo": nombre, "cantidad": m.cantidad, "fecha": m.fecha_hora}
                        for m, nombre in movs],
    }


# ---------- gráfica: salidas de los últimos 6 meses ----------
@router.get("/salidas-por-mes")
def salidas_por_mes(db: Session = Depends(get_db)):
    hoy = date.today()
    meses, y, m = [], hoy.year, hoy.month
    for _ in range(6):
        meses.append((y, m))
        m -= 1
        if m == 0:
            y, m = y - 1, 12
    meses.reverse()

    mes = func.to_char(Movimiento.fecha_hora, "YYYY-MM").label("mes")
    filas = db.execute(
        select(mes, func.sum(Movimiento.cantidad))
        .where(Movimiento.tipo == "salida",
               func.date(Movimiento.fecha_hora) >= date(meses[0][0], meses[0][1], 1))
        .group_by(mes)
    ).all()
    por_mes = {clave: int(total) for clave, total in filas}
    return [{"etiqueta": MESES[mm - 1], "valor": por_mes.get(f"{yy}-{mm:02d}", 0)} for yy, mm in meses]


# ---------- generar reporte (DEBE ir al final: {tipo} atraparía las rutas de arriba) ----------
@router.get("/{tipo}")
def generar_reporte(tipo: str, formato: str = "excel", desde: date | None = None,
                    hasta: date | None = None, db: Session = Depends(get_db)):
    if tipo not in REPORTES:
        raise HTTPException(404, "Reporte no encontrado")
    if formato not in ("excel", "pdf"):
        raise HTTPException(400, "Formato inválido: usa excel o pdf")

    hasta = hasta or date.today()
    desde = desde or (hasta - timedelta(days=30))
    if desde > hasta:
        raise HTTPException(400, "La fecha inicial no puede ser posterior a la final")

    titulo, columnas, filas = REPORTES[tipo](db, desde, hasta)

    if formato == "excel":
        buf = a_excel(titulo, columnas, filas)
        tipo_mime = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        ext = "xlsx"
    else:
        buf = a_pdf(titulo, columnas, filas, f"Periodo: {desde} a {hasta}")
        tipo_mime, ext = "application/pdf", "pdf"

    return StreamingResponse(buf, media_type=tipo_mime,
                             headers={"Content-Disposition": f'attachment; filename="{tipo}.{ext}"'})