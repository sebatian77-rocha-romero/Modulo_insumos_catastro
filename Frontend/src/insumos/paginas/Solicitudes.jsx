import styles from '../componentes/Elementos.module.css'
import { Btn_agregar, TarjetaSolicitud, AccionesFila } from '../componentes/Elementos'
import Encabezado from '../componentes/Encabezado'


const pestanas = ['Todas (24)', 'Pendientes (7)', 'Aprobadas (9)', 'Entregadas (6)', 'Rechazadas (2)']

const solicitudes = [
  { id: 1, folio: 'SOL-0231', fecha: '04 nov 2026', titulo: 'Recursos Humanos', detalle: '3 insumos · Papel bond tamaño carta, folders, plumas', estado: 'pendiente' },
  { id: 2, folio: 'SOL-0230', fecha: '03 nov 2026', titulo: 'Sistemas', detalle: '1 insumo · Tóner negro', estado: 'pendiente' },
  { id: 3, folio: 'SOL-0229', fecha: '02 nov 2026', titulo: 'Contabilidad', detalle: '2 insumos · Grapas, marcadores', estado: 'aprobada' },
  { id: 4, folio: 'SOL-0228', fecha: '30 oct 2026', titulo: 'Intendencia', detalle: '2 insumos · Cloro, guantes de nitrilo', estado: 'entregada' },
  { id: 5, folio: 'SOL-0227', fecha: '29 oct 2026', titulo: 'Sistemas', detalle: '1 insumo · Cable HDMI', estado: 'rechazada' },
]


export default function Solicitudes () {
  return (
    <>
      <Encabezado icono="solicitudes" titulo="Solicitudes" />
      <section className={styles.panel}>
        <div className={styles.pestanas}>
          {pestanas.map((texto, i) => (
            <Btn_agregar key={texto} tipo={i === 0 ? 'primario' : 'secundario'}>{texto}</Btn_agregar>
          ))}
          <span className={styles.empujar}>
            <Btn_agregar>+ Nueva solicitud</Btn_agregar>
          </span>
        </div>

        <div className={styles.lista}>
          {solicitudes.map((s) => (
            <TarjetaSolicitud key={s.id} folio={s.folio} fecha={s.fecha} titulo={s.titulo} detalle={s.detalle} estado={s.estado}>
              {s.estado === 'pendiente' && <Btn_agregar tipo="secundario">Cancelar solicitud</Btn_agregar>}
              <AccionesFila acciones={[{ icono: 'ver', etiqueta: 'Ver detalle' }]} />
            </TarjetaSolicitud>
          ))}
        </div>
      </section>
    </>
  )
}