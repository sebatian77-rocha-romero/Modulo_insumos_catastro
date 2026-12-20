import { useEffect, useState } from 'react'
import styles from '../componentes/Elementos.module.css'
import modal from '../componentes/Sections.module.css'
import { Estado, BarraFiltros, Btn_agregar, Btn_secundario, tipoPorEstado, TarjetaResumen, AccionesFila } from '../componentes/Elementos'
import { TablaDatos } from '../componentes/tabla_insumos'
import { Fondo_tabla } from '../componentes/Sections'
import Encabezado from '../componentes/Encabezado'
import { Paginacion } from '../componentes/Paginacion'
import { api, cargarTodos } from '../../api'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import { puedeVer } from '../../auth/acceso'

const POR_PAGINA = 10
const lista = (d) => (Array.isArray(d) ? d : d?.items ?? [])


function estadoDe(existencia, minimo) {
  if (existencia <= 0) return 'sin_stock'
  if (minimo > 0 && existencia <= minimo) return 'stock_bajo'
  return 'disponible'
}

const TEXTO_ESTADO = { disponible: 'Disponible', stock_bajo: 'Stock bajo', sin_stock: 'Sin stock' }
const TEXTO_TIPO = { entrada: 'Entrada', salida: 'Salida', ajuste: 'Ajuste' }
const PREFIJO_ORIGEN = (m) =>
  m.id_entrada ? `ENT-${String(m.id_entrada).padStart(4, '0')}`
    : m.id_solicitud ? `SOL-${String(m.id_solicitud).padStart(4, '0')}`
    : m.id_inventario ? `INV-${String(m.id_inventario).padStart(4, '0')}` : '—'

function exportarCSV(filas) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const encabezado = ['Código', 'Nombre', 'Categoría', 'Existencia', 'Unidad', 'Mínimo', 'Estado']
  const cuerpo = filas.map((f) =>
    [f.codigo, f.nombre, f.categoria, f.existencia, f.unidad, f.minimo, TEXTO_ESTADO[f.estado]].map(esc).join(','))
  const texto = '\uFEFF' + [encabezado.map(esc).join(','), ...cuerpo].join('\n')   // BOM: Excel respeta los acentos
  const url = URL.createObjectURL(new Blob([texto], { type: 'text/csv;charset=utf-8' }))
  const enlace = document.createElement('a')
  enlace.href = url
  enlace.download = 'inventario.csv'
  enlace.click()
  URL.revokeObjectURL(url)
}

// ---------- ventana con el historial de movimientos de un insumo ----------
function Historial({ insumo, onCerrar }) {
  const [movs, setMovs] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api(`/movimientos?id_insumo=${insumo.id}&por_pagina=50`)
      .then((d) => setMovs(d.items.map((m) => ({
        id: m.id_movimiento,
        fecha: new Date(m.fecha_hora).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' }),
        tipo: TEXTO_TIPO[m.tipo] ?? m.tipo,
        cantidad: m.cantidad,
        antes: m.existencia_anterior,
        despues: m.existencia_nueva,
        usuario: m.usuario,
        origen: PREFIJO_ORIGEN(m),
      }))))
      .catch((e) => setError(e.message))
      .finally(() => setCargando(false))
  }, [insumo.id])

  const columnas = [
    { titulo: 'Fecha', campo: 'fecha' },
    { titulo: 'Tipo', campo: 'tipo' },
    { titulo: 'Cantidad', campo: 'cantidad' },
    { titulo: 'Existencia antes', campo: 'antes' },
    { titulo: 'Existencia después', campo: 'despues' },
    { titulo: 'Folio', campo: 'origen' },
    { titulo: 'Usuario', campo: 'usuario' },
  ]

  return (
    <div className={modal.fondo} onClick={onCerrar}>
      <div className={modal.caja} style={{ maxWidth: 900, width: '100%' }} role="dialog" aria-modal="true"
        onClick={(e) => e.stopPropagation()}>
        <h2>Historial de {insumo.nombre}</h2>
        {error && <p role="alert">{error}</p>}
        <TablaDatos columnas={columnas} items={movs} cargando={cargando} vacio="Este insumo aún no tiene movimientos" />
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Btn_secundario tipo="secundario" onClick={onCerrar}>Cerrar</Btn_secundario>
        </div>
      </div>
    </div>
  )
}

// ---------- pantalla ----------
export default function Inventario() {
  const [filas, setFilas] = useState([])
  const [categorias, setCategorias] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [busqueda, setBusqueda] = useState('')
  const [categoria, setCategoria] = useState('')
  const [estado, setEstado] = useState('')
  const [pagina, setPagina] = useState(1)
  const [historial, setHistorial] = useState(null)
  const navigate = useNavigate()
  const { usuario } = useAuth()

  useEffect(() => {
    async function cargar() {
      try {
        const [i, c, u] = await Promise.all([
          cargarTodos('/insumos'), api('/categorias'), api('/unidades'),
        ])
        const cats = Object.fromEntries(lista(c).map((x) => [x.id_categoria, x.nom_categoria]))
        const unis = Object.fromEntries(lista(u).map((x) => [x.id_unidad, x.abreviatura || x.nombre]))
        setCategorias(lista(c).filter((x) => x.activo !== false))
        setFilas(lista(i).filter((x) => x.activo !== false).map((x) => {
          const existencia = Number(x.existencia_actual)
          const minimo = Number(x.stock_minimo)
          return {
            id: x.id_insumo,
            codigo: x.codigo || '—',
            nombre: x.nombre,
            idCategoria: x.id_categoria,
            categoria: cats[x.id_categoria] ?? '—',
            existencia,
            unidad: unis[x.id_unidad] ?? '',
            minimo,
            estado: estadoDe(existencia, minimo),
          }
        }))
      } catch (err) {
        setError(err.message)
      } finally {
        setCargando(false)
      }
    }
    cargar()
  }, [])

  const resumen = [
    { id: 1, numero: filas.length, texto: 'insumos activos' },
    { id: 2, numero: filas.filter((f) => f.estado === 'stock_bajo').length, texto: 'con stock bajo' },
    { id: 3, numero: filas.filter((f) => f.estado === 'sin_stock').length, texto: 'sin existencias' },
  ]

  const termino = busqueda.trim().toLowerCase()
  const filtradas = filas
    .filter((f) => `${f.codigo} ${f.nombre}`.toLowerCase().includes(termino))
    .filter((f) => !categoria || String(f.idCategoria) === categoria)
    .filter((f) => !estado || f.estado === estado)

  const visibles = filtradas.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA)

  const columnas = [
    { titulo: 'Código', campo: 'codigo' },
    { titulo: 'Nombre', campo: 'nombre' },
    { titulo: 'Categoría', campo: 'categoria' },
    { titulo: 'Stock', render: (f) => `${f.existencia} ${f.unidad}` },
    { titulo: 'Mínimo', campo: 'minimo' },
    { titulo: 'Estado', render: (f) => <Estado tipo={tipoPorEstado[f.estado]}>{TEXTO_ESTADO[f.estado]}</Estado> },
    {
      titulo: 'Historial',
      render: (f) => (
        <AccionesFila acciones={[{
          icono: 'historial', etiqueta: 'Ver historial de movimientos', onClick: () => setHistorial(f),
        }]} />
      ),
    },
  ]

  const filtros = [
    {
      etiqueta: 'Categoría',
      valor: categoria,
      onChange: (v) => { setCategoria(v); setPagina(1) },
      opciones: [
        { valor: '', texto: 'Todas las categorías' },
        ...categorias.map((c) => ({ valor: String(c.id_categoria), texto: c.nom_categoria })),
      ],
    },
    {
      etiqueta: 'Estado',
      valor: estado,
      onChange: (v) => { setEstado(v); setPagina(1) },
      opciones: [
        { valor: '', texto: 'Todos los estados' },
        { valor: 'disponible', texto: 'Disponible' },
        { valor: 'stock_bajo', texto: 'Stock bajo' },
        { valor: 'sin_stock', texto: 'Sin stock' },
      ],
    },
  ]

  return (
    <>
      <Encabezado icono="inventario" titulo="Inventario" />

      <div className={styles.resumenes}>
        {resumen.map((r) => (
          <TarjetaResumen key={r.id} numero={r.numero} texto={r.texto} />
        ))}
      </div>

      <Fondo_tabla>
        <BarraFiltros
          placeholder="Buscar insumo por nombre o código..."
          valor={busqueda}
          onBuscar={(t) => { setBusqueda(t); setPagina(1) }}
          filtros={filtros}
        >
          <Btn_agregar tipo="secundario" onClick={() => exportarCSV(filtradas)}>Exportar</Btn_agregar>
          {puedeVer(usuario?.rol, 'conteo') && (
            <Btn_secundario tipo="secundario" onClick={() => navigate('/inventario/conteo')}>Conteo físico</Btn_secundario>
          )}
        </BarraFiltros>
        {error && <p role="alert">{error}</p>}
        <TablaDatos columnas={columnas} items={visibles} cargando={cargando} vacio="No hay insumos con esos filtros" />
        {!cargando && (
          <Paginacion pagina={pagina} porPagina={POR_PAGINA} total={filtradas.length}
            onCambiar={setPagina} etiqueta="insumos" />
        )}
      </Fondo_tabla>

      {historial && <Historial insumo={historial} onCerrar={() => setHistorial(null)} />}
    </>
  )
}