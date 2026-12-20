import { useEffect, useState } from 'react'
import styles from '../componentes/Elementos.module.css'
import { Btn_agregar, Estado } from '../componentes/Elementos'
import { TablaDatos } from '../componentes/tabla_insumos'
import Encabezado from '../componentes/Encabezado'
import { api, cargarTodos } from '../../api'
import { folio, fechaCorta, textoEstado } from './SolicitudUTIL'

const columnasRecientes = [
  { titulo: 'Vale', campo: 'vale' },
  { titulo: 'Fecha', campo: 'fecha' },
  { titulo: 'Área', campo: 'departamento' },
  { titulo: 'Solicitante', campo: 'solicitante' },
  { titulo: 'Insumos', campo: 'total_lineas' },
]

export default function Salidas() {
  const [cola, setCola] = useState([])
  const [recientes, setRecientes] = useState([])
  const [selId, setSelId] = useState(null)
  const [sel, setSel] = useState(null)
  const [cant, setCant] = useState({})   
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')
  const [ocupado, setOcupado] = useState(false)

  async function cargar() {
    try {
      const [a, p, e] = await Promise.all([
        cargarTodos('/solicitudes?estado=autorizada'),
        cargarTodos('/solicitudes?estado=parcial'),
        api('/solicitudes?estado=entregada&por_pagina=10'),
      ])
      const pendientes = [...a, ...p].sort((x, y) => x.id_solicitud - y.id_solicitud)
      setCola(pendientes)
      setRecientes(e.items.map((s) => ({
        ...s, id: s.id_solicitud, vale: s.folio_vale, fecha: fechaCorta(s.fecha_solicitud),
      })))
      setSelId((actual) =>
        pendientes.some((s) => s.id_solicitud === actual) ? actual : pendientes[0]?.id_solicitud ?? null)
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => { cargar() }, [])

  useEffect(() => {
    if (selId === null) { setSel(null); return }
    api(`/solicitudes/${selId}`)
      .then((s) => {
        setSel(s)
        const inicial = {}
        s.lineas.forEach((l) => {
          const pendiente = l.cantidad_solicitada - l.cantidad_entregada
          inicial[l.id_insumo] = Math.max(0, Math.min(pendiente, l.existencia_actual))
        })
        setCant(inicial)
      })
      .catch((e) => setError(e.message))
  }, [selId])

  async function entregar() {
    setError(''); setAviso('')
    const lineas = Object.entries(cant)
      .map(([id, c]) => ({ id_insumo: Number(id), cantidad: Number(c) }))
      .filter((l) => l.cantidad > 0)
    if (lineas.length === 0) return setError('No hay cantidades por entregar')

    setOcupado(true)
    try {
      const r = await api(`/solicitudes/${selId}/entregar`, { method: 'POST', body: JSON.stringify({ lineas }) })
      setAviso(`Entrega registrada. Vale ${r.folio_vale} (${textoEstado[r.estado]})`)
      await cargar()
      
      // si la solicitud sigue en la cola (parcial) se recarga su detalle
      api(`/solicitudes/${selId}`).then((s) => {
        setSel(s)
        const inicial = {}
        s.lineas.forEach((l) => {
          const p = l.cantidad_solicitada - l.cantidad_entregada
          inicial[l.id_insumo] = Math.max(0, Math.min(p, l.existencia_actual))
        })
        setCant(inicial)
      }).catch(() => {})
    } catch (err) {
      setError(err.message)
    } finally {
      setOcupado(false)
    }
  }

  const columnas = [
    { titulo: 'Insumo', campo: 'nombre' },
    { titulo: 'Pendiente', render: (l) => l.cantidad_solicitada - l.cantidad_entregada },
    { titulo: 'Disponible', campo: 'existencia_actual' },
    {
      titulo: 'Entregar ahora',
      render: (l) => (
        <input type="number" min="0" className={styles.entradaNumero}
          aria-label={`Cantidad a entregar de ${l.nombre}`}
          value={cant[l.id_insumo] ?? ''}
          onChange={(e) => setCant({ ...cant, [l.id_insumo]: e.target.value })} />
      ),
    },
  ]

  return (
    <>
      <Encabezado icono="salidas" titulo="Salidas" />

      <div className={styles.fila}>
        <section className={`${styles.panel} ${styles.lateral}`}>
          <h2 className={styles.tituloPanel}>Por entregar ({cola.length})</h2>
          <div className={styles.lista}>
            {cola.length === 0 && <p className={styles.textoSuave}>No hay solicitudes autorizadas.</p>}
            {cola.map((c) => (
              <button key={c.id_solicitud} type="button"
                className={`${styles.itemCola} ${c.id_solicitud === selId ? styles.itemColaActivo : ''}`}
                onClick={() => { setSelId(c.id_solicitud); setError(''); setAviso('') }}>
                <span className={styles.colaFila}>
                  <span className={styles.colaFolio}>{folio(c.id_solicitud)}</span>
                  <span className={styles.textoSuave}>{textoEstado[c.estado]}</span>
                </span>
                <span>{c.departamento}</span>
                <span className={styles.textoSuave}>{c.total_lineas} insumo(s) · {c.solicitante}</span>
              </button>
            ))}
          </div>
        </section>

        <section className={`${styles.panel} ${styles.principal}`}>
          {sel ? (
            <>
              <div className={styles.cabeceraDetalle}>
                <div>
                  <h2 className={styles.tituloPanel}>{folio(sel.id_solicitud)} · {sel.departamento}</h2>
                  <p className={styles.textoSuave}>Solicitó {sel.solicitante}</p>
                </div>
                <Estado tipo="aviso">{textoEstado[sel.estado]}</Estado>
              </div>
              <TablaDatos columnas={columnas} items={sel.lineas.map((l) => ({ ...l, id: l.id_insumo }))} />
              <div className={styles.botones}>
                <Btn_agregar disabled={ocupado} onClick={entregar}>
                  {ocupado ? 'Registrando...' : 'Registrar entrega'}
                </Btn_agregar>
                <span className={styles.textoSuave}>Puedes entregar menos de lo pendiente; el resto queda para otra salida.</span>
              </div>
            </>
          ) : (
            <p className={styles.textoSuave}>Selecciona una solicitud autorizada.</p>
          )}
          {error && <p role="alert">{error}</p>}
          {aviso && <p className={styles.textoSuave}>{aviso}</p>}
        </section>
      </div>

      <section className={styles.panel}>
        <h2 className={styles.tituloPanel}>Entregas recientes</h2>
        <TablaDatos columnas={columnasRecientes} items={recientes} vacio="Aún no hay entregas completas" />
      </section>
    </>
  )
}