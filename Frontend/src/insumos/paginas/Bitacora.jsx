import styles from "../componentes/Elementos.module.css";
import { Estado, BarraFiltros } from "../componentes/Elementos";
import { TablaDatos } from '../componentes/tabla_insumos'
import { Fondo_tabla } from '../componentes/Sections'
import Encabezado from "../componentes/Encabezado"
import { Paginacion } from '../componentes/Paginacion'





const eventos = [
  { id: 1, fecha: '04 nov 2026 · 09:12', usuario: 'Ana Martínez', accion: 'Autorización', detalle: 'Aprobó la solicitud de Contabilidad (2 insumos)', folio: 'SOL-0229' },
  { id: 2, fecha: '04 nov 2026 · 08:47', usuario: 'Luis Ortega', accion: 'Salida', detalle: '10 hojas de Papel bond tamaño carta a Recursos Humanos', folio: 'SAL-0118' },
  { id: 3, fecha: '03 nov 2026 · 16:20', usuario: 'Luis Ortega', accion: 'Entrada', detalle: '40 cajas de Papel bond tamaño carta de Papelería Central', folio: 'ENT-0045' },
  { id: 4, fecha: '03 nov 2026 · 12:05', usuario: 'Ana Martínez', accion: 'Rechazo', detalle: 'Rechazó la solicitud de Sistemas: stock insuficiente', folio: 'SOL-0225' },
  { id: 5, fecha: '02 nov 2026 · 10:31', usuario: 'Ana Martínez', accion: 'Usuario', detalle: 'Cambió el departamento de Carla Ruiz a Recursos Humanos', folio: 'USR-007' },
]

const tipoPorAccion = {
  Entrada: 'exito',
  Salida: 'neutro',
  Autorización: 'info',
  Rechazo: 'peligro',
  Usuario: 'verde',
}

const columnas = [
  { titulo: 'Fecha y hora', campo: 'fecha' },
  { titulo: 'Usuario', campo: 'usuario' },
  { titulo: 'Acción', render: (f) => <Estado tipo={tipoPorAccion[f.accion]}>{f.accion}</Estado> },
  { titulo: 'Detalle', campo: 'detalle' },
  { titulo: 'Folio', campo: 'folio' },
]

const filtros = [
  {
    etiqueta: 'Tipo de acción',
    opciones: [
      { valor: '', texto: 'Todas las acciones' },
      { valor: 'entrada', texto: 'Entrada' },
      { valor: 'salida', texto: 'Salida' },
      { valor: 'autorizacion', texto: 'Autorización' },
      { valor: 'rechazo', texto: 'Rechazo' },
      { valor: 'usuario', texto: 'Usuario' },
    ],
  },
  {
    etiqueta: 'Usuario',
    opciones: [
      { valor: '', texto: 'Todos los usuarios' },
      { valor: 'ana', texto: 'Ana Martínez' },
      { valor: 'luis', texto: 'Luis Ortega' },
    ],
  },
  {
    etiqueta: 'Periodo',
    opciones: [
      { valor: '7', texto: 'Últimos 7 días' },
      { valor: '30', texto: 'Últimos 30 días' },
    ],
  },
]

export default function Bitacora() {
  return (
    <>
      <Encabezado icono="bitacora" titulo="Bitácora" />

      <Fondo_tabla>
        <p className={styles.aviso}>Registro de solo lectura: los eventos no se pueden editar ni eliminar desde el sistema.</p>
        <BarraFiltros placeholder="Buscar por folio, usuario o detalle..." filtros={filtros} />
        <TablaDatos columnas={columnas} items={eventos} />
        <Paginacion pagina={1} porPagina={5} total={214} onCambiar={() => {}} etiqueta="eventos" />
      </Fondo_tabla>
    </>
  )
}
