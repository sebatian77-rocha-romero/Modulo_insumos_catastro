import styles from '../ModuloInsumos.module.css'
import Icono from '../componentes/Icono'
import { SectionHeader_2, Fondo_tabla } from '../componentes/Sections'
import { TablaDatos, BarraBusqueda } from '../componentes/tabla_insumos'
import { Paginacion } from '../componentes/Paginacion'
import { TemaSwitch } from '../componentes/Elementos'
import MenuUsuario from '../componentes/MenuUsuario'
import { api } from '../../api'

import { useState, useEffect } from 'react'

const POR_PAGINA = 10

const columnas = [
  { titulo: 'Código', campo: 'codigo' },
  { titulo: 'Nombre', campo: 'nombre' },
  { titulo: 'Existencia', campo: 'existencia' },
  { titulo: 'Mínimo', campo: 'minimo' },
  { titulo: 'Ubicación', campo: 'ubicacion' },
  { titulo: 'Estado', render: (fila) => (fila.bajo ? 'Stock bajo' : 'Normal') },
  { titulo: 'Activo', render: (fila) => (fila.activo ? 'Sí' : 'No') },
]

export default function Insumos() {
  const [insumos, setInsumos] = useState([])
  const [total, setTotal] = useState(0)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [pagina, setPagina] = useState(1)
  const [busqueda, setBusqueda] = useState('')

  useEffect(() => {
    let vigente = true
    const params = new URLSearchParams({
      limit: String(POR_PAGINA),
      offset: String((pagina - 1) * POR_PAGINA),
    })
    if (busqueda.trim()) params.set('q', busqueda.trim())

    async function cargar() {
      setCargando(true)
      setError('')
      try {
        const datos = await api(`/insumos?${params}`)
        if (!vigente) return
        setInsumos(datos.items.map((i) => ({
          id: i.id_insumo,
          codigo: i.codigo || '—',
          nombre: i.nombre,
          existencia: i.existencia_actual,
          minimo: i.stock_minimo,
          ubicacion: i.ubicacion_actual || '—',
          bajo: i.existencia_actual <= i.stock_minimo,
          activo: i.activo,
        })))
        setTotal(datos.total)
      } catch (err) {
        if (!vigente) return
        setInsumos([])
        setTotal(0)
        setError(err.message)
      } finally {
        if (vigente) setCargando(false)
      }
    }

    cargar()
    return () => { vigente = false }
  }, [pagina, busqueda])

  const buscar = (texto) => {
    setBusqueda(texto)
    setPagina(1) // al buscar, vuelve a la primera página
  }

  return (
    <>
      <div className={styles.topBar}>
        <TemaSwitch />
        <MenuUsuario />
      </div>

      <SectionHeader_2 className={styles.encabezado}>
        <Icono nombre="insumos" size={60} className={styles.iconoEncabezado} />
        <h1 className={styles.titulo}>Insumos</h1>
      </SectionHeader_2>

      <Fondo_tabla>
        <BarraBusqueda valor={busqueda} onChange={buscar} />
        {error && <p role="alert">{error}</p>}
        <TablaDatos
          columnas={columnas}
          items={insumos}
          cargando={cargando}
          vacio="No hay insumos registrados"
        />
        {!cargando && (
          <Paginacion
            pagina={pagina}
            porPagina={POR_PAGINA}
            total={total}
            onCambiar={setPagina}
            etiqueta="insumos"
          />
        )}
      </Fondo_tabla>
    </>
  )
}