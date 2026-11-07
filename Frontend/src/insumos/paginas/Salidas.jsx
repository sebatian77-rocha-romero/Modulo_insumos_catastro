import styles from '../componentes/Elementos.module.css'
import { Campo, Btn_agregar } from '../componentes/Elementos'
import { TablaDatos } from '../componentes/tabla_insumos'
import Encabezado from '../componentes/Encabezado'

// Datos fijos de ejemplo. Con el backend esto viene de la API.
const salidas = [
  { id: 1, folio: 'SAL-0118', fecha: '03 nov 2026', insumo: 'Papel bond tamaño carta', area: 'Recursos Humanos', cantidad: '10 hojas' },
  { id: 2, folio: 'SAL-0117', fecha: '03 nov 2026', insumo: 'Tóner negro', area: 'Sistemas', cantidad: '1 pieza' },
  { id: 3, folio: 'SAL-0116', fecha: '02 nov 2026', insumo: 'Cloro', area: 'Intendencia', cantidad: '4 litros' },
  { id: 4, folio: 'SAL-0115', fecha: '30 oct 2026', insumo: 'Grapas', area: 'Contabilidad', cantidad: '2 cajas' },
  { id: 5, folio: 'SAL-0114', fecha: '29 oct 2026', insumo: 'Guantes de nitrilo', area: 'Intendencia', cantidad: '3 cajas' },
]

const columnas = [
  { titulo: 'Folio', campo: 'folio' },
  { titulo: 'Fecha', campo: 'fecha' },
  { titulo: 'Insumo', campo: 'insumo' },
  { titulo: 'Área', campo: 'area' },
  { titulo: 'Cantidad', campo: 'cantidad' },
]

const opcionesInsumo = [
  { valor: 1, texto: 'Papel bond tamaño carta' },
  { valor: 2, texto: 'Tóner negro' },
  { valor: 3, texto: 'Cloro' },
]

const opcionesArea = [
  { valor: 1, texto: 'Recursos Humanos' },
  { valor: 2, texto: 'Contabilidad' },
  { valor: 3, texto: 'Sistemas' },
]

export default function Salidas() {
  return (
    <>
      <Encabezado icono="salidas" titulo="Salidas" />

      <div className={styles.fila}>
        <section className={`${styles.panel} ${styles.lateral}`}>
          <h2 className={styles.tituloPanel}>Registrar salida</h2>

          <Campo etiqueta="Insumo" id="insumo" tipo="select" opciones={opcionesInsumo} ayuda="Disponible: 150 hojas" />

          <div className={styles.filaCampos}>
            <Campo etiqueta="Cantidad" id="cantidad" tipo="number" defaultValue={10} />
            <Campo etiqueta="Unidad" id="unidad" defaultValue="pp" readOnly />
          </div>

          <Campo etiqueta="Área solicitante" id="area" tipo="select" opciones={opcionesArea} />
          <Campo etiqueta="Observaciones" id="obs" tipo="textarea" placeholder="Opcional" />

          <Btn_agregar>Registrar salida</Btn_agregar>
        </section>

        <section className={`${styles.panel} ${styles.principal}`}>
          <h2 className={styles.tituloPanel}>Salidas recientes</h2>
          <TablaDatos columnas={columnas} items={salidas} />
        </section>
      </div>
    </>
  )
}
