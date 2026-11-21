import styles from '../ModuloInsumos.module.css'
import Icono from '../componentes/Icono'
import { SectionHeader_2, Fondo_tabla } from '../componentes/Sections'
import { TablaDatos, BarraBusqueda } from '../componentes/tabla_insumos'
import { Paginacion } from '../componentes/Paginacion'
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
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [pagina, setPagina] = useState(1)
  const [busqueda, setBusqueda] = useState('')


    async function cargar() {
    try {
      const datos = await api('/insumos?por_pagina=100')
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
    } catch (err) {
      setError(err.message)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    cargar()
  }, [])

  const filtrados = insumos.filter((i) =>
    i.nombre.toLowerCase().includes(busqueda.trim().toLowerCase())
  )
  const visibles = filtrados.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA)

  const buscar = (texto) => {
    setBusqueda(texto)
    setPagina(1) // al buscar, vuelve a la primera página
  }

  return (
    <>
      <div className={styles.topBar}>
        <button type="button" className={styles.botonIcono} aria-label="Notificaciones">
          <Icono nombre="notificacion" size={19} />
        </button>
        <div className={styles.usuario}>
          <span className={styles.avatar}><Icono nombre="usuario" size={17} /></span>
          <span>Usuario</span>
        </div>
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
          items={visibles}
          cargando={cargando}
          vacio="No hay insumos registrados"
        />
        {!cargando && (
          <Paginacion
            pagina={pagina}
            porPagina={POR_PAGINA}
            total={filtrados.length}
            onCambiar={setPagina}
            etiqueta="insumos"
          />
        )}
      </Fondo_tabla>
    </>
  )
}