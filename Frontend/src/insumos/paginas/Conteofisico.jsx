import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import styles from '../componentes/Elementos.module.css'
import { Btn_agregar, Btn_secundario, BarraFiltros, Estado } from '../componentes/Elementos'
import { TablaDatos } from '../componentes/tabla_insumos'
import { Fondo_tabla } from '../componentes/Sections'
import Encabezado from '../componentes/Encabezado'
import { api } from '../../api'

const fecha = (iso) =>
  iso ? new Date(iso).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'

export default function ConteoFisico() {
  const navigate = useNavigate()
  const [conteos, setConteos] = useState([])
  const [detalle, setDetalle] = useState(null)          // null = vista de lista
  const [capturas, setCapturas] = useState({})          // { id_detalle: { contada, obs } }
  const [busqueda, setBusqueda] = useState('')
  const [cargando, setCargando] = useState(true)
  const [ocupado, setOcupado] = useState(false)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')

  async function cargarLista() {
    try {
      setConteos(await api('/inventario-fisico'))
    } catch (err) {
      setError(err.message)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => { cargarLista() }, [])

  async function abrirDetalle(id) {
    setError(''); setAviso('')
    try {
      const d = await api(`/inventario-fisico/${id}`)
      const inicial = {}
      d.lineas.forEach((l) => {
        inicial[l.id_detalle] = { contada: l.existencia_contada ?? '', obs: l.observaciones ?? '' }
      })
      setCapturas(inicial)
      setDetalle(d)
    } catch (err) {
      setError(err.message)
    }
  }

  async function iniciar() {
    setError(''); setAviso(''); setOcupado(true)
    try {
      const r = await api('/inventario-fisico', { method: 'POST', body: JSON.stringify({}) })
      await cargarLista()
      await abrirDetalle(r.id_inventario)
    } catch (err) {
      setError(err.message)
    } finally {
      setOcupado(false)
    }
  }

  async function guardarAvance() {
    const lineas = Object.entries(capturas).map(([id, c]) => ({
      id_detalle: Number(id),
      existencia_contada: c.contada === '' ? null : Number(c.contada),
      observaciones: c.obs.trim() || null,
    }))
    await api(`/inventario-fisico/${detalle.id_inventario}/conteo`, {
      method: 'PUT', body: JSON.stringify({ lineas }),
    })
  }

  async function guardar() {
    setError(''); setAviso(''); setOcupado(true)
    try {
      await guardarAvance()
      setAviso('Avance guardado')
    } catch (err) {
      setError(err.message)
    } finally {
      setOcupado(false)
    }
  }

  async function cerrar() {
    setError(''); setAviso('')
    const lineas = detalle.lineas
    const sinContar = lineas.filter((l) => capturas[l.id_detalle]?.contada === '').length
    if (sinContar > 0) return setError(`Faltan ${sinContar} insumo(s) por contar`)

    const diferencias = lineas.filter((l) => Number(capturas[l.id_detalle].contada) !== l.existencia_sistema).length
    const texto = diferencias === 0
      ? '¿Cerrar el conteo? No hay diferencias que ajustar.'
      : `Se ajustarán ${diferencias} insumo(s): la existencia del sistema quedará igual a lo contado. Esto no se puede deshacer. ¿Cerrar el conteo?`
    if (!window.confirm(texto)) return

    setOcupado(true)
    try {
      await guardarAvance()
      const r = await api(`/inventario-fisico/${detalle.id_inventario}/cerrar`, { method: 'POST' })
      setDetalle(null)
      setAviso(`Conteo cerrado. Ajustes aplicados: ${r.ajustes}`)
      await cargarLista()
    } catch (err) {
      setError(err.message)
    } finally {
      setOcupado(false)
    }
  }

  const cambiar = (id, campo, valor) =>
    setCapturas({ ...capturas, [id]: { ...capturas[id], [campo]: valor } })

  // ---------- vista de detalle ----------
  if (detalle) {
    const editable = detalle.abierto
    const termino = busqueda.trim().toLowerCase()
    const contados = detalle.lineas.filter((l) => capturas[l.id_detalle]?.contada !== '').length

    const filas = detalle.lineas
      .filter((l) => `${l.codigo ?? ''} ${l.nombre}`.toLowerCase().includes(termino))
      .map((l) => ({ ...l, id: l.id_detalle }))

    const columnas = [
      { titulo: 'Código', render: (l) => l.codigo || '—' },
      { titulo: 'Insumo', campo: 'nombre' },
      { titulo: 'En sistema', campo: 'existencia_sistema' },
      {
        titulo: 'Contado',
        render: (l) => editable ? (
          <input type="number" min="0" className={styles.entradaNumero}
            aria-label={`Cantidad contada de ${l.nombre}`}
            value={capturas[l.id_detalle]?.contada ?? ''}
            onChange={(e) => cambiar(l.id_detalle, 'contada', e.target.value)} />
        ) : (l.existencia_contada ?? '—'),
      },
      {
        titulo: 'Diferencia',
        render: (l) => {
          const contada = editable ? capturas[l.id_detalle]?.contada : l.existencia_contada
          if (contada === '' || contada === null || contada === undefined) return '—'
          const dif = Number(contada) - l.existencia_sistema
          if (dif === 0) return <Estado tipo="exito">Sin diferencia</Estado>
          return <Estado tipo={dif < 0 ? 'peligro' : 'aviso'}>{dif < 0 ? `Faltan ${-dif}` : `Sobran ${dif}`}</Estado>
        },
      },
      {
        titulo: 'Observaciones',
        render: (l) => editable ? (
          <input type="text" maxLength={255} className={styles.entradaNumero} style={{ width: '100%' }}
            aria-label={`Observaciones de ${l.nombre}`}
            value={capturas[l.id_detalle]?.obs ?? ''}
            onChange={(e) => cambiar(l.id_detalle, 'obs', e.target.value)} />
        ) : (l.observaciones || '—'),
      },
    ]

    return (
      <>
        <Encabezado icono="inventario" titulo={`Conteo físico ${detalle.periodo}`} />
        <Fondo_tabla>
          <p className={styles.textoSuave}>
            Responsable: {detalle.responsable} · Inicio: {fecha(detalle.fecha_inicio)}
            {detalle.fecha_cierre && ` · Cierre: ${fecha(detalle.fecha_cierre)}`}
            {editable && ` · Contados: ${contados} de ${detalle.lineas.length}`}
          </p>
          {editable && (
            <p className={styles.aviso}>
              Mientras el conteo esté abierto evita registrar entradas o salidas: al cerrar, la existencia
              del sistema se ajusta a lo contado.
            </p>
          )}

          <BarraFiltros placeholder="Buscar insumo por nombre o código..." valor={busqueda}
            onBuscar={setBusqueda} filtros={[]}>
            <Btn_secundario tipo="secundario" onClick={() => { setDetalle(null); setError(''); setAviso('') }}>
              Volver
            </Btn_secundario>
          </BarraFiltros>

          {error && <p role="alert">{error}</p>}
          {aviso && <p className={styles.textoSuave}>{aviso}</p>}

          <TablaDatos columnas={columnas} items={filas} vacio="No hay insumos con esa búsqueda" />

          {editable && (
            <div className={styles.botones}>
              <Btn_secundario tipo="secundario" disabled={ocupado} onClick={guardar}>Guardar avance</Btn_secundario>
              <Btn_agregar disabled={ocupado} onClick={cerrar}>Cerrar y ajustar inventario</Btn_agregar>
            </div>
          )}
        </Fondo_tabla>
      </>
    )
  }

  // ---------- vista de lista ----------
  const hayAbierto = conteos.some((c) => c.abierto)

  const columnas = [
    { titulo: 'Periodo', campo: 'periodo' },
    { titulo: 'Responsable', campo: 'responsable' },
    { titulo: 'Inicio', render: (c) => fecha(c.fecha_inicio) },
    { titulo: 'Cierre', render: (c) => fecha(c.fecha_cierre) },
    { titulo: 'Avance', render: (c) => `${c.contados} de ${c.total}` },
    { titulo: 'Con diferencia', campo: 'con_diferencia' },
    { titulo: 'Estado', render: (c) => <Estado tipo={c.abierto ? 'aviso' : 'exito'}>{c.abierto ? 'Abierto' : 'Cerrado'}</Estado> },
    {
      titulo: 'Acciones',
      render: (c) => (
        <Btn_agregar tipo="secundario" onClick={() => abrirDetalle(c.id_inventario)}>
          {c.abierto ? 'Continuar' : 'Ver'}
        </Btn_agregar>
      ),
    },
  ]

  return (
    <>
      <Encabezado icono="inventario" titulo="Conteo físico" />
      <Fondo_tabla>
        <p className={styles.textoSuave}>
          Compara lo que hay en bodega con lo que dice el sistema. Al cerrar el conteo, las diferencias
          se ajustan y quedan en el historial de movimientos.
        </p>
        <div className={styles.botones}>
          <Btn_secundario tipo="secundario" onClick={() => navigate('/inventario')}>Volver a Inventario</Btn_secundario>
          {!hayAbierto && (
            <Btn_agregar disabled={ocupado} onClick={iniciar}>
              {ocupado ? 'Iniciando...' : 'Iniciar conteo del mes'}
            </Btn_agregar>
          )}
        </div>
        {error && <p role="alert">{error}</p>}
        {aviso && <p className={styles.textoSuave}>{aviso}</p>}
        <TablaDatos columnas={columnas} items={conteos.map((c) => ({ ...c, id: c.id_inventario }))}
          cargando={cargando} vacio="Aún no se ha hecho ningún conteo" />
      </Fondo_tabla>
    </>
  )
}