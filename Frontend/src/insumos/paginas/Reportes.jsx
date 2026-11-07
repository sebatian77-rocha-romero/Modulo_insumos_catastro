import styles from '../componentes/Elementos.module.css'
import { Btn_agregar, Campo, GraficaBarras } from '../componentes/Elementos'
import Encabezado from '../componentes/Encabezado'

const reportes = [
  { id: 1, titulo: 'Existencias actuales', detalle: 'Stock de cada insumo con su estado: disponible o stock bajo.' },
  { id: 2, titulo: 'Entradas por periodo', detalle: 'Recepciones agrupadas por proveedor y fecha.' },
  { id: 3, titulo: 'Salidas por área', detalle: 'Consumo de insumos de cada área solicitante.' },
  { id: 4, titulo: 'Stock bajo', detalle: 'Insumos por debajo del mínimo, listos para reponer.' },
]

const salidasPorMes = [
  { etiqueta: 'Jun', valor: 38 },
  { etiqueta: 'Jul', valor: 52 },
  { etiqueta: 'Ago', valor: 44 },
  { etiqueta: 'Sep', valor: 61 },
  { etiqueta: 'Oct', valor: 47 },
  { etiqueta: 'Nov', valor: 55 },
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

export default function Reportes() {
  return (
    <>
      <Encabezado icono="reportes" titulo="Reportes" />

      <div className={styles.fila}>
        <section className={`${styles.panel} ${styles.mitad}`}>
          <h2 className={styles.tituloPanel}>Generar reporte</h2>

          <div className={styles.filaCampos}>
            <Campo etiqueta="Periodo" id="periodo" tipo="select" opciones={periodos} />
            <Campo etiqueta="Formato" id="formato" tipo="select" opciones={formatos} />
          </div>

          <div className={styles.cuadricula}>
            {reportes.map((r) => (
              <div key={r.id} className={styles.tarjeta}>
                <h3 className={styles.tituloTarjeta}>{r.titulo}</h3>
                <p className={styles.textoSuave}>{r.detalle}</p>
                <Btn_agregar tipo="secundario">Generar</Btn_agregar>
              </div>
            ))}
          </div>
        </section>

        <section className={`${styles.panel} ${styles.mitad}`}>
          <div>
            <h2 className={styles.tituloPanel}>Salidas por mes</h2>
            <p className={styles.textoSuave}>Piezas entregadas, junio – noviembre 2026</p>
          </div>
          <GraficaBarras titulo="Salidas por mes" datos={salidasPorMes} />
        </section>
      </div>
    </>
  )
}
