import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Encabezado from '../componentes/Encabezado'
import { Btn_agregar, BarraFiltros, Estado } from '../componentes/Elementos'
import { Paginacion } from '../componentes/Paginacion'
import { Fondo_tabla } from '../componentes/Sections'
import { TablaDatos } from '../componentes/tabla_insumos'



const ENTRADAS = [
  { id: 1, folio: 'A-10234', fecha: '04 nov 2026', proveedor: 'Papelería Central', insumos: 3, total: '$5,022.80', registro: 'Luis Ortega', estado: 'Pendiente' },
  { id: 2, folio: 'FAC-8891', fecha: '02 nov 2026', proveedor: 'Suministros del Norte', insumos: 1, total: '$2,436.00', registro: 'Luis Ortega', estado: 'Validada' },
  { id: 3, folio: 'A-10198', fecha: '30 oct 2026', proveedor: 'Higiene Total', insumos: 2, total: '$1,980.50', registro: 'Ana Martínez', estado: 'Validada' },
]

const filtros = [
  {
    etiqueta: 'Tipo de acción',
    opciones: [
      { valor: '', texto: 'filtrar por categoria' },
      { valor: 'mas reciente', texto: 'mas reciente' },
      { valor: 'validado', texto: 'validado' },
      { valor: 'pendiente', texto: 'pendiente' },
      { valor: 'mayor cantidad', texto: 'mas costosos' },
      { valor: 'mas barratos', texto: 'mas barratos' },
      { valor: 'mayor cantidad de insumo', texto: 'mayor cantidad de insumo' },
      { valor: 'menor cantidad de insumo', texto: 'menor cantidad de insumo' },

    ],
  },
]

const POR_PAGINA = 1

const COLUMNAS = [
  { titulo: 'Comprobante', campo: 'folio' },
  { titulo: 'Entrega', campo: 'fecha' },
  { titulo: 'Proveedor', campo: 'proveedor' },
  { titulo: 'Insumos', campo: 'insumos' },
  { titulo: 'Total', campo: 'total' },
  { titulo: 'Registró', campo: 'registro' },
  {
    titulo: 'Estado',
    render: ({ estado }) => (
      <Estado tipo={estado === 'Validada' ? 'exito' : 'aviso'}>{estado}</Estado>
    ),
  },
  {
    titulo: 'Acciones',
    render: (entrada) => (
      <>
        <Btn_agregar tipo="secundario">Ver</Btn_agregar>
        {entrada.estado === 'Pendiente' && <Btn_agregar>Validar</Btn_agregar>}
      </>
    ),
  },
]


export default function Entradas() {
  const navigate = useNavigate()
  const [pagina, setPagina] = useState(1)
  const [cargando, setCargando] = useState(true)
  const [busqueda, setBusqueda] = useState('')

  useEffect(() => {
    const temporizador = setTimeout(() => setCargando(false), 3000)
    return () => clearTimeout(temporizador)
  }, [])

  const termino = busqueda.trim().toLowerCase()
  const filtrados = ENTRADAS.filter((entrada) =>
    [entrada.folio, entrada.fecha, entrada.proveedor, entrada.insumos, entrada.total, entrada.registro, entrada.estado]
      .join(' ')
      .toLowerCase()
      .includes(termino)
  )
  const visibles = filtrados.slice((pagina - 3) * POR_PAGINA, pagina * POR_PAGINA)

  function buscar(texto) {
    setBusqueda(texto)
    setPagina(3)
  }

  return (
    <>
      <Encabezado titulo="Entradas" icono="entradas" />
      <Fondo_tabla>
        <BarraFiltros placeholder="Buscar por comprobante" filtros={filtros} />
        <Btn_agregar onClick={() => navigate('nueva')}>+ Nueva entrada</Btn_agregar>

        <TablaDatos
          columnas={COLUMNAS}
          items={visibles}
          cargando={cargando}
          vacio="No hay entradas registradas"
        />
        {!cargando && (
          <Paginacion
            pagina={pagina}
            porPagina={POR_PAGINA}
            total={filtrados.length}
            onCambiar={setPagina}
            etiqueta="entradas"
          />
        )}
      </Fondo_tabla>
    </>
  )
}
