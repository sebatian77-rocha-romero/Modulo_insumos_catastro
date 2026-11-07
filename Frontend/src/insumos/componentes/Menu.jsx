import { useEffect, useRef, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { useRuta } from '../RutaBase'
import Icono from './Icono'
import styles from './Menu.module.css'

const opciones = [
  { destino: '',         texto: 'Inicio',   icono: 'inicio', end: true },
  { destino: 'insumos',  texto: 'Insumos',  icono: 'insumos' },
  { destino: 'inventario', texto: 'Inventario', icono: 'inventario' },
  { destino: 'entradas', texto: 'Entradas', icono: 'entradas' },
  { destino: 'salidas',  texto: 'Salidas',  icono: 'salidas' },
  { destino: 'solicitudes',  texto: 'Solicitudes',  icono: 'solicitudes' },
  { destino: 'autorizaciones', texto: 'Autorizaciones', icono: 'autorizaciones' },
  { destino: 'reportes', texto: 'Reportes', icono: 'reportes' },
  { destino: 'catalogo',  texto: 'Catalogo',  icono: 'catalogo' },
  { destino: 'usuarios',  texto: 'Usuarios',  icono: 'usuarios' },
  { destino: 'bitacora', texto: 'Bitácora', icono: 'bitacora' },
]

export default function MenuLateral() {
  const [abierto, setAbierto] = useState(false)
  const contenedorRef = useRef(null)
  const ruta = useRuta()
  const cerrar = () => setAbierto(false)

  useEffect(() => {
    const cerrarAlPulsarFuera = (evento) => {
      if (contenedorRef.current && !contenedorRef.current.contains(evento.target)) {
        setAbierto(false)
      }
    }

    document.addEventListener('pointerdown', cerrarAlPulsarFuera)
    return () => document.removeEventListener('pointerdown', cerrarAlPulsarFuera)
  }, [])

  return (
    <div className={styles.contenedor} ref={contenedorRef}>
      <button
        type="button"
        className={`${styles.boton} ${abierto ? styles.botonAbierto : ''}`}
        aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'}
        aria-expanded={abierto}
        onClick={() => setAbierto(!abierto)}
      >
        <Icono nombre="menu" size={24} />
      </button>

      <nav className={`${styles.lista} ${abierto ? styles.abierta : ''}`}>
        {opciones.map(({ destino, texto, icono, end }) => (
          <NavLink
            key={destino}
            to={ruta(destino)}
            end={end}
            onClick={cerrar}
            className={({ isActive }) => `${styles.enlace} ${isActive ? styles.activo : ''}`}
          >
            <Icono nombre={icono} size={18} />
            {texto}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}