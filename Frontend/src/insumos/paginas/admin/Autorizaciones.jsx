import styles from "../../componentes/Elementos.module.css";
import { Btn_agregar, Estado, Campo } from "../../componentes/Elementos";
import { TablaDatos } from "../../componentes/tabla_insumos";
import Encabezado from "../../componentes/Encabezado"


// Datos fijos de ejemplo. Con el backend esto viene de la API.
const cola = [
  { id: 1, folio: 'SOL-0231', fecha: '04 nov', area: 'Recursos Humanos', resumen: '3 insumos · Carla Ruiz', activa: true },
  { id: 2, folio: 'SOL-0230', fecha: '03 nov', area: 'Sistemas', resumen: '1 insumo · Jorge Salas', activa: false },
  { id: 3, folio: 'SOL-0227', fecha: '02 nov', area: 'Contabilidad', resumen: '2 insumos · Jorge Salas', activa: false },
  { id: 4, folio: 'SOL-0226', fecha: '30 oct', area: 'Intendencia', resumen: '4 insumos · Carla Ruiz', activa: false },
]

const items = [
  { id: 1, nombre: 'Papel bond tamaño carta', solicitado: '200 hojas', disponible: '150 hojas', autorizar: 150 },
  { id: 2, nombre: 'Folders manila', solicitado: '20 piezas', disponible: '60 piezas', autorizar: 20 },
  { id: 3, nombre: 'Plumas azules', solicitado: '10 piezas', disponible: '25 piezas', autorizar: 10 },
]

const columnas = [
  { titulo: 'Insumo', campo: 'nombre' },
  { titulo: 'Solicitado', campo: 'solicitado' },
  { titulo: 'Disponible', campo: 'disponible' },
  {
    titulo: 'Autorizar',
    render: (fila) => (
      <input
        type="number"
        defaultValue={fila.autorizar}
        aria-label={`Cantidad a autorizar de ${fila.nombre}`}
        className={styles.entradaNumero}
      />
    ),
  },
]

export default function Autorizaciones() {
  return (
    <>
      <Encabezado icono="autorizaciones" titulo="Autorizaciones" />

      <div className={styles.fila}>
        <section className={`${styles.panel} ${styles.lateral}`}>
          <h2 className={styles.tituloPanel}>Pendientes de revisar ({cola.length})</h2>
          <div className={styles.lista}>
            {cola.map((c) => (
              <button key={c.id} type="button" className={`${styles.itemCola} ${c.activa ? styles.itemColaActivo : ''}`}>
                <span className={styles.colaFila}>
                  <span className={styles.colaFolio}>{c.folio}</span>
                  <span className={styles.textoSuave}>{c.fecha}</span>
                </span>
                <span>{c.area}</span>
                <span className={styles.textoSuave}>{c.resumen}</span>
              </button>
            ))}
          </div>
        </section>

        <section className={`${styles.panel} ${styles.principal}`}>
          <div className={styles.cabeceraDetalle}>
            <div>
              <h2 className={styles.tituloPanel}>SOL-0231 · Recursos Humanos</h2>
              <p className={styles.textoSuave}>Solicitó Carla Ruiz · 04 nov 2026</p>
            </div>
            <Estado tipo="aviso">Pendiente</Estado>
          </div>

          <TablaDatos columnas={columnas} items={items} />

          <Campo etiqueta="Motivo (obligatorio si rechazas)" id="motivo" tipo="textarea" placeholder="Escribe el motivo de la decisión" />

          <div className={styles.botones}>
            <Btn_agregar tipo="aprobar">Aprobar solicitud</Btn_agregar>
            <Btn_agregar tipo="rechazar">Rechazar</Btn_agregar>
            <span className={styles.textoSuave}>No puedes autorizar solicitudes creadas por ti. Cada decisión queda en la bitácora.</span>
          </div>
        </section>
      </div>
    </>
  )
}