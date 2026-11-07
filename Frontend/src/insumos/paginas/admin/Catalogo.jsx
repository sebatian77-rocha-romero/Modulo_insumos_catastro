import styles from "../../componentes/Elementos.module.css";
import Encabezado from '../../componentes/Encabezado'
import { Btn_agregar, BarraFiltros, Estado, AccionesFila} from '../../componentes/Elementos'

const categorias = [
  { id: 1, nombre: 'Todas', total: 38, activa: true },
  { id: 2, nombre: 'Papelería', total: 12, activa: false },
  { id: 3, nombre: 'Oficina', total: 9, activa: false },
  { id: 4, nombre: 'Limpieza', total: 8, activa: false },
  { id: 5, nombre: 'Cómputo', total: 5, activa: false },
  { id: 6, nombre: 'Seguridad', total: 4, activa: false },
]

const insumos = [
  { id: 1, codigo: 'INS-001', nombre: 'Papel bond tamaño carta', categoria: 'Papelería', unidad: 'hoja' },
  { id: 2, codigo: 'INS-002', nombre: 'Tóner negro', categoria: 'Oficina', unidad: 'pieza' },
  { id: 3, codigo: 'INS-003', nombre: 'Cloro', categoria: 'Limpieza', unidad: 'litro' },
  { id: 4, codigo: 'INS-004', nombre: 'Guantes de nitrilo', categoria: 'Seguridad', unidad: 'caja' },
  { id: 5, codigo: 'INS-005', nombre: 'Grapas', categoria: 'Oficina', unidad: 'caja' },
  { id: 6, codigo: 'INS-006', nombre: 'Cable HDMI', categoria: 'Cómputo', unidad: 'pieza' },
]

const acciones = [
  { icono: 'editar', etiqueta: 'Editar insumo' },
  { icono: 'eliminar', etiqueta: 'Eliminar insumo', peligro: true },
]


export default function Catalogo() {
  return (
    <>
      <Encabezado icono="catalogo" titulo="Catalogo" />
      <div className={styles.fila}>
        <section className={`${styles.panel} ${styles.lateral}`}>
          <h2 className={styles.tituloPanel}>Categorías</h2>
          <div className={styles.categorias}>
            {categorias.map((c) => (
              <Btn_agregar key={c.id} type="button" className={`${styles.categoria} ${c.activa ? styles.categoriaActiva : ''}`}>
                <span>{c.nombre}</span>
                <span>{c.total}</span>
              </Btn_agregar>
            ))}
          </div>
          <Btn_agregar tipo="secundario">+ Nueva categoría</Btn_agregar>
        </section>

        <section className={`${styles.panel} ${styles.principal}`}>
          <BarraFiltros placeholder="Buscar insumo por nombre o código...">
            <Btn_agregar>+ Nuevo insumo</Btn_agregar>
          </BarraFiltros>

          <div className={styles.cuadricula}>
            {insumos.map((i) => (
              <div key={i.id} className={styles.tarjeta}>
                <div className={styles.cabeceraTarjeta}>
                  <span className={styles.textoSuave}>{i.codigo}</span>
                  <Estado tipo="info">{i.categoria}</Estado>
                </div>
                <strong>{i.nombre}</strong>
                <span className={styles.textoSuave}>Unidad: {i.unidad}</span>
                <AccionesFila acciones={acciones} />
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  )
}