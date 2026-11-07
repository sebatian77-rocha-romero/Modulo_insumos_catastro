import styles from '../ModuloInsumos.module.css'
import Icono from '../componentes/Icono'
import { SectionHeader_2, Fondo_tabla } from '../componentes/Sections'
import { TablaDatos, BarraBusqueda } from '../componentes/tabla_insumos'
import { Paginacion } from '../componentes/Paginacion'

import { useState, useEffect } from 'react'

const POR_PAGINA = 5

// Datos de prueba (12 para que se vean 3 páginas)
const insumos = Array.from({ length: 12 }, (_, i) => ({
  id: i + 1,
  nombre: `Insumo ${String.fromCharCode(65 + i)}`,
  cantidad: (i + 1) * 5,
  unidad: i % 2 === 0 ? 'kg' : 'l',
  codigo: `INS-${String(i + 1).padStart(3, '0')}`,
  activo: i % 3 !== 0,
}))

const columnas = [
  { titulo: 'ID', campo: 'id' },
  { titulo: 'Nombre', campo: 'nombre' },
  { titulo: 'Cantidad', campo: 'cantidad' },
  { titulo: 'Unidad', campo: 'unidad' },
  { titulo: 'Código', campo: 'codigo' },
  { titulo: 'Activo', render: (fila) => (fila.activo ? 'Sí' : 'No') },
]

export default function Insumos() {
  const [cargando, setCargando] = useState(true)
  const [pagina, setPagina] = useState(1)
  const [busqueda, setBusqueda] = useState('')

  useEffect(() => {
    const temporizador = setTimeout(() => setCargando(false), 3000)
    return () => clearTimeout(temporizador)
  }, [])

  const filtrados = insumos.filter((i) =>
    i.nombre.toLowerCase().includes(busqueda.toLowerCase())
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
        <BarraBusqueda  />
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