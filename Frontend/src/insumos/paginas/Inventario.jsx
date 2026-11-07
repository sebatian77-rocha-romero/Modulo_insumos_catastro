import styles from "../componentes/Elementos.module.css";
import { Estado, BarraFiltros, Btn_agregar, tipoPorEstado, TarjetaResumen, AccionesFila } from "../componentes/Elementos";
import { TablaDatos } from '../componentes/tabla_insumos'
import { Fondo_tabla } from '../componentes/Sections'
import Encabezado from "../componentes/Encabezado"
import { Paginacion } from '../componentes/Paginacion'



const resumen = [
  { id: 1, numero: 38, texto: 'insumos activos' },
  { id: 2, numero: 5, texto: 'con stock bajo' },
  { id: 3, numero: 1, texto: 'sin existencias' },
]

const inventario = [
  { id: 1, codigo: 'INS-001', nombre: 'Papel bond tamaño carta', categoria: 'Papelería', stock: '150 hojas', minimo: 50, estado: 'disponible' },
  { id: 2, codigo: 'INS-002', nombre: 'Tóner negro', categoria: 'Oficina', stock: '4 piezas', minimo: 5, estado: 'stock_bajo' },
  { id: 3, codigo: 'INS-003', nombre: 'Cloro', categoria: 'Limpieza', stock: '80 litros', minimo: 20, estado: 'disponible' },
  { id: 4, codigo: 'INS-004', nombre: 'Guantes de nitrilo', categoria: 'Seguridad', stock: '12 cajas', minimo: 15, estado: 'stock_bajo' },
  { id: 5, codigo: 'INS-006', nombre: 'Cable HDMI', categoria: 'Cómputo', stock: '0 piezas', minimo: 2, estado: 'sin_stock' },
]

const columnas = [
  { titulo: 'Código', campo: 'codigo' },
  { titulo: 'Nombre', campo: 'nombre' },
  { titulo: 'Categoría', campo: 'categoria' },
  { titulo: 'Stock', campo: 'stock' },
  { titulo: 'Mínimo', campo: 'minimo' },
  { titulo: 'Estado', render: (f) => <Estado tipo={tipoPorEstado[f.estado]}>{f.estado.replace('_', ' ')}</Estado> },
  { titulo: 'Historial', render: () => <AccionesFila acciones={[{ icono: 'historial', etiqueta: 'Ver historial de movimientos' }]} /> },
]

const filtros = [
  {
    etiqueta: 'Categoría',
    opciones: [
      { valor: '', texto: 'Todas las categorías' },
      { valor: 'papeleria', texto: 'Papelería' },
      { valor: 'oficina', texto: 'Oficina' },
      { valor: 'limpieza', texto: 'Limpieza' },
    ],
  },
  {
    etiqueta: 'Estado',
    opciones: [
      { valor: '', texto: 'Todos los estados' },
      { valor: 'disponible', texto: 'Disponible' },
      { valor: 'stock_bajo', texto: 'Stock bajo' },
      { valor: 'sin_stock', texto: 'Sin stock' },
    ],
  },
]

export default function Inventario() {
  return (
    <>
      <Encabezado icono="inventario" titulo="Inventario" />

      <div className={styles.resumenes}>
        {resumen.map((r) => (
          <TarjetaResumen key={r.id} numero={r.numero} texto={r.texto} />
        ))}
      </div>

      <Fondo_tabla>
        <BarraFiltros placeholder="Buscar insumo por nombre o código..." filtros={filtros}>
          <Btn_agregar tipo="secundario">Exportar</Btn_agregar>
        </BarraFiltros>
        <TablaDatos columnas={columnas} items={inventario} />
        <Paginacion pagina={1} porPagina={5} total={38} onCambiar={() => {}} etiqueta="insumos" />
      </Fondo_tabla>
    </>
  )
}
