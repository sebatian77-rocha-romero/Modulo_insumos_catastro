import { useEffect, useState } from 'react'
import styles from '../componentes/Elementos.module.css'
import { Btn_agregar, Campo, GraficaBarras } from '../componentes/Elementos'
import Encabezado from '../componentes/Encabezado'
import { api } from '../../api'

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const reportes = [
  { id: 1, clave: 'existencias', titulo: 'Existencias actuales', detalle: 'Stock de cada insumo con su estado: disponible o stock bajo.', usaPeriodo: false },
  { id: 2, clave: 'entradas', titulo: 'Entradas por periodo', detalle: 'Recepciones agrupadas por proveedor y fecha.', usaPeriodo: true },
  { id: 3, clave: 'salidas', titulo: 'Salidas por área', detalle: 'Consumo de insumos de cada área solicitante.', usaPeriodo: true },
  { id: 4, clave: 'stock-bajo', titulo: 'Stock bajo', detalle: 'Insumos por debajo del mínimo, listos para reponer.', usaPeriodo: false },
]

const periodos = [
  { valor: '30', texto: 'Últimos 30 días' },
  { valor: 'trimestre', texto: 'Este trimestre' },
  { valor: 'anio', texto: 'Este año' },
]

const formatos = [
  { valor: 'pdf', texto: 'PDF' },
  { valor: 'excel', texto: 'Excel' },
]

const fechaIso = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

function rango(periodo) {
  const hoy = new Date()
  let inicio
  if (periodo === '30') inicio = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() - 30)
  else if (periodo === 'trimestre') inicio = new Date(hoy.getFullYear(), Math.floor(hoy.getMonth() / 3) * 3, 1)
  else inicio = new Date(hoy.getFullYear(), 0, 1)
  return { desde: fechaIso(inicio), hasta: fechaIso(hoy) }
}

export default function Reportes() {
  const [periodo, setPeriodo] = useState('30')
  const [formato, setFormato] = useState('excel')
  const [ocupado, setOcupado] = useState('')
  const [error, setError] = useState('')
  const [salidasPorMes, setSalidasPorMes] = useState([])

  useEffect(() => {
    api('/reportes/salidas-por-mes').then(setSalidasPorMes).catch(() => {})
  }, [])

  async function generar(reporte) {
    setError('')
    setOcupado(reporte.clave)
    try {
      const { desde, hasta } = rango(periodo)
      const params = new URLSearchParams({ formato, desde, hasta })
      const resp = await fetch(`${API}/reportes/${reporte.clave}?${params}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      })
      if (!resp.ok) {
        const cuerpo = await resp.json().catch(() => ({}))
        throw new Error(typeof cuerpo.detail === 'string' ? cuerpo.detail : 'No se pudo generar el reporte')
      }
      const url = URL.createObjectURL(await resp.blob())
      const enlace = document.createElement('a')
      enlace.href = url
      enlace.download = `${reporte.clave}.${formato === 'pdf' ? 'pdf' : 'xlsx'}`
      enlace.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      setError(err.message)
    } finally {
      setOcupado('')
    }
  }

  return (
    <>
      <Encabezado icono="reportes" titulo="Reportes" />

      <div className={styles.fila}>
        <section className={`${styles.panel} ${styles.mitad}`}>
          <h2 className={styles.tituloPanel}>Generar reporte</h2>

          <div className={styles.filaCampos}>
            <Campo etiqueta="Periodo" id="periodo" tipo="select" opciones={periodos}
              value={periodo} onChange={(e) => setPeriodo(e.target.value)} />
            <Campo etiqueta="Formato" id="formato" tipo="select" opciones={formatos}
              value={formato} onChange={(e) => setFormato(e.target.value)} />
          </div>

          {error && <p role="alert">{error}</p>}

          <div className={styles.cuadricula}>
            {reportes.map((r) => (
              <div key={r.id} className={styles.tarjeta}>
                <h3 className={styles.tituloTarjeta}>{r.titulo}</h3>
                <p className={styles.textoSuave}>{r.detalle}</p>
                {!r.usaPeriodo && <p className={styles.textoSuave}>Refleja el estado actual, sin periodo.</p>}
                <Btn_agregar tipo="secundario" disabled={ocupado === r.clave} onClick={() => generar(r)}>
                  {ocupado === r.clave ? 'Generando...' : 'Generar'}
                </Btn_agregar>
              </div>
            ))}
          </div>
        </section>

        <section className={`${styles.panel} ${styles.mitad}`}>
          <div>
            <h2 className={styles.tituloPanel}>Salidas por mes</h2>
            <p className={styles.textoSuave}>Piezas entregadas en los últimos 6 meses</p>
          </div>
          <GraficaBarras titulo="Salidas por mes" datos={salidasPorMes} />
        </section>
      </div>
    </>
  )
}