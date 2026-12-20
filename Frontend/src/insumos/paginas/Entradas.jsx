import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Encabezado from '../componentes/Encabezado'
import { Btn_agregar, Btn_secundario, BarraFiltros, Estado } from '../componentes/Elementos'
import { Paginacion } from '../componentes/Paginacion'
import { Fondo_tabla } from '../componentes/Sections'
import { TablaDatos } from '../componentes/tabla_insumos'
import { api, cargarTodos } from '../../api'
import { useAuth } from '../../auth/AuthContext'
import styles from '../componentes/Sections.module.css'


const dinero = (valor) => 
  Number(valor).toLocaleString('es-MX')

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

const POR_PAGINA = 10

export default function Entradas() {
  const navigate = useNavigate()
  const { usuario } = useAuth()
  const puedeValidar = ['administrador', 'administrativo'].includes(usuario?.rol)
  const puedeCancelar = ['administrador', 'administrativo'].includes(usuario?.rol)
  const [cargando, setCargando] = useState(true)
  const [entradas, setEntradas] = useState([])
  const [error, setError] = useState('')
  const [busqueda, setBusqueda] = useState('')
  const [pagina, setPagina] = useState(1)
  const [orden, setOrden] = useState('')
  const [confirmacion, setConfirmacion] = useState(null)


  const filtrosConEstado = filtros.map((f) => ({
    ...f,
    valor: orden,
    onChange: (v) => { setOrden(v); setPagina(1) },
  }))

  async function cargar() {
    try {
      const datos = await cargarTodos('/entradas')
      setEntradas(datos.map((e) => ({
        id: e.id_entrada,
        folio: e.folio || 'Sin folio',
        fecha: e.fecha_entrega,
        proveedor: e.proveedor,
        insumos: e.num_insumos,
        total: dinero(e.total),
        totalNumero: Number(e.total),
        registro: e.registro,
        estado: e.validacion ? 'Validada' : 'Pendiente',
      })))
    } catch (err) {
      setError(err.message)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    cargar()
  }, [])

  async function validar(entrada) {
    setError('')
    try {
      await api(`/entradas/${entrada.id}/validar`, { method: 'POST' })
      await cargar()                // recarga la lista: ahora aparece como "Validada"
    } catch (err) {
      setError(err.message)         // 409, 403... el mensaje del backend
    }
  }

  async function cancelar(entrada) {
    setError('')
    try {
      await api(`/entradas/${entrada.id}/cancelar`, { method: 'POST' })
      await cargar()                // recarga la lista: ahora aparece como "Validada"
    } catch (err) {
      setError(err.message)         // 409, 403... el mensaje del backend
    }
  }

  async function confirmarAccion() {
    const seleccion = confirmacion
    setConfirmacion(null)
    if (seleccion?.accion === 'validar') await validar(seleccion.entrada)
    if (seleccion?.accion === 'cancelar') await cancelar(seleccion.entrada)
  }

  const termino = busqueda.trim().toLowerCase()

  const filtrados = entradas.filter((entrada) =>
    [entrada.folio, entrada.fecha, entrada.proveedor, entrada.insumos, entrada.total, entrada.registro, entrada.estado]
      .join(' ')
      .toLowerCase()
      .includes(termino)
  )
  .filter((entrada) => {
    if (orden === 'validado') return entrada.estado === 'Validada'
    if (orden === 'pendiente') return entrada.estado === 'Pendiente'
    return true
  })

  const ordenados = [...filtrados].sort((a, b) => {
    if (orden === 'mas reciente') return b.fecha.localeCompare(a.fecha)
    if (orden === 'mayor cantidad') return b.totalNumero - a.totalNumero
    if (orden === 'mas barratos') return a.totalNumero - b.totalNumero
    if (orden === 'mayor cantidad de insumo') return b.insumos - a.insumos
    if (orden === 'menor cantidad de insumo') return a.insumos - b.insumos
    return 0
  })

  function buscar(texto) {
    setBusqueda(texto)
    setPagina(1)
  }

  const visibles = ordenados.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA)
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
          <Btn_agregar tipo="secundario" onClick={() => navigate(`${entrada.id}`)}>Ver</Btn_agregar>
          {entrada.estado === 'Pendiente' && puedeValidar && (
            <Btn_agregar onClick={() => setConfirmacion({ accion: 'validar', entrada })}>Validar</Btn_agregar>
          )}

          {entrada.estado === 'Pendiente' && puedeCancelar && (
            <Btn_secundario onClick={() => setConfirmacion({ accion: 'cancelar', entrada })}>Cancelar</Btn_secundario>
          )}
        </>
      ),
    },
  ]

  return (
    <>
      <Encabezado titulo="Entradas" icono="entradas" />
      <Fondo_tabla>
        <BarraFiltros
          placeholder="Buscar por comprobante"
          valor={busqueda}
          onBuscar={buscar}
          filtros={filtrosConEstado}
        >
          <Btn_agregar onClick={() => navigate('nueva')}>+ Nueva entrada</Btn_agregar>
        </BarraFiltros>
        {error && <p role="alert">{error}</p>}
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
      {confirmacion && (
        <div className={styles.fondo} onClick={() => setConfirmacion(null)}>
          <div
            className={styles.caja}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirmacion-titulo"
            aria-describedby="confirmacion-mensaje"
            onClick={(e) => e.stopPropagation()}
          >
            {confirmacion.accion === 'validar' ? (
              <h2 id="confirmacion-titulo" className={styles.confirmacionTitulo_A}>
                Validar entrada
              </h2>
            ) : (
              <h2 id="confirmacion-titulo" className={styles.confirmacionTitulo_B}>
                Cancelar entrada
              </h2>
            )}
            <p id="confirmacion-mensaje" className={styles.confirmacionMensaje}>
              {confirmacion.accion === 'validar'
                ? `¿Validar la entrada ${confirmacion.entrada.folio}? Esto suma las existencias al inventario.`
                : `¿Cancelar la entrada ${confirmacion.entrada.folio}? Se eliminará junto con su comprobante. No afecta el inventario.`}
            </p>
            <div className={styles.confirmacionAcciones}>
              <Btn_secundario tipo="secundario" onClick={() => setConfirmacion(null)}>
                Volver
              </Btn_secundario>
              {confirmacion.accion === 'validar' ? (
                <Btn_agregar onClick={confirmarAccion}>Sí, validar</Btn_agregar>
              ) : (
                <Btn_secundario onClick={confirmarAccion}>Sí, cancelar</Btn_secundario>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}