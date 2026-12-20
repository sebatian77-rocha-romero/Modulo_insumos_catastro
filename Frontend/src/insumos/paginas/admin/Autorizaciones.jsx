import { useEffect, useState } from 'react'
import styles from '../../componentes/Elementos.module.css'
import { Btn_agregar, Estado, Campo } from '../../componentes/Elementos'
import { TablaDatos } from '../../componentes/tabla_insumos'
import Encabezado from '../../componentes/Encabezado'
import { api, cargarTodos } from '../../../api'
import { folio, fechaCorta } from '../SolicitudUTIL'

const columnas = [
  { titulo: 'Insumo', campo: 'nombre' },
  { titulo: 'Solicitado', campo: 'cantidad_solicitada' },
  { titulo: 'Disponible', campo: 'existencia_actual' },
]

export default function Autorizaciones() {
  const [cola, setCola] = useState([])
  const [selId, setSelId] = useState(null)
  const [sel, setSel] = useState(null)
  const [motivo, setMotivo] = useState('')
  const [error, setError] = useState('')
  const [ocupado, setOcupado] = useState(false)

  async function cargarCola() {
    try {
      const datos = await cargarTodos('/solicitudes?estado=pendiente')
      setCola(datos)
      setSelId((actual) =>
        datos.some((s) => s.id_solicitud === actual) ? actual : datos[0]?.id_solicitud ?? null)
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => { cargarCola() }, [])

  useEffect(() => {
    if (selId === null) { setSel(null); return }
    api(`/solicitudes/${selId}`).then(setSel).catch((e) => setError(e.message))
  }, [selId])

  async function decidir(accion) {
    setError('')
    if (accion === 'rechazar' && motivo.trim().length < 3) {
      return setError('Escribe el motivo del rechazo (mínimo 3 caracteres)')
    }
    setOcupado(true)
    try {
      await api(`/solicitudes/${selId}/${accion}`, {
        method: 'POST',
        body: accion === 'rechazar' ? JSON.stringify({ motivo: motivo.trim() }) : undefined,
      })
      setMotivo('')
      await cargarCola()
    } catch (err) {
      setError(err.message)
    } finally {
      setOcupado(false)
    }
  }

  return (
    <>
      <Encabezado icono="autorizaciones" titulo="Autorizaciones" />
      <div className={styles.fila}>
        <section className={`${styles.panel} ${styles.lateral}`}>
          <h2 className={styles.tituloPanel}>Pendientes de revisar ({cola.length})</h2>
          <div className={styles.lista}>
            {cola.length === 0 && <p className={styles.textoSuave}>No hay solicitudes pendientes.</p>}
            {cola.map((c) => (
              <button key={c.id_solicitud} type="button"
                className={`${styles.itemCola} ${c.id_solicitud === selId ? styles.itemColaActivo : ''}`}
                onClick={() => { setSelId(c.id_solicitud); setError('') }}>
                <span className={styles.colaFila}>
                  <span className={styles.colaFolio}>{folio(c.id_solicitud)}</span>
                  <span className={styles.textoSuave}>{fechaCorta(c.fecha_solicitud)}</span>
                </span>
                <span>{c.departamento}</span>
                <span className={styles.textoSuave}>{c.total_lineas} insumo(s) · {c.solicitante}</span>
              </button>
            ))}
          </div>
        </section>

        <section className={`${styles.panel} ${styles.principal}`}>
          {!sel ? (
            <p className={styles.textoSuave}>Selecciona una solicitud.</p>
          ) : (
            <>
              <div className={styles.cabeceraDetalle}>
                <div>
                  <h2 className={styles.tituloPanel}>{folio(sel.id_solicitud)} · {sel.departamento}</h2>
                  <p className={styles.textoSuave}>Solicitó {sel.solicitante} · {fechaCorta(sel.fecha_solicitud)}</p>
                  {sel.observaciones && <p className={styles.textoSuave}>{sel.observaciones}</p>}
                </div>
                <Estado tipo="aviso">Pendiente</Estado>
              </div>

              <TablaDatos columnas={columnas} items={sel.lineas.map((l) => ({ ...l, id: l.id_insumo }))} />

              <Campo etiqueta="Motivo (obligatorio si rechazas)" id="motivo" tipo="textarea"
                placeholder="Escribe el motivo de la decisión" value={motivo}
                onChange={(e) => setMotivo(e.target.value)} />

              {error && <p role="alert">{error}</p>}

              <div className={styles.botones}>
                <Btn_agregar tipo="aprobar" disabled={ocupado} onClick={() => decidir('autorizar')}>Aprobar solicitud</Btn_agregar>
                <Btn_agregar tipo="rechazar" disabled={ocupado} onClick={() => decidir('rechazar')}>Rechazar</Btn_agregar>
                <span className={styles.textoSuave}>Cada decisión queda en la bitácora.</span>
              </div>
            </>
          )}
          {!sel && error && <p role="alert">{error}</p>}
        </section>
      </div>
    </>
  )
}