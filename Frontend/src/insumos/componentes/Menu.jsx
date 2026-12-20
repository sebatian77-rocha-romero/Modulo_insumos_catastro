import { useEffect, useRef } from 'react'
import { NavLink } from 'react-router-dom'
import { useRuta } from '../RutaBase'
import { useAuth } from '../../auth/AuthContext'  
import { puedeVer } from '../../auth/acceso'    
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

export default function MenuLateral({ abierto, onCambiarAbierto }) {
  const contenedorRef = useRef(null)
  const ruta = useRuta()
  const { usuario } = useAuth()                                   

  //solo las pantallas permitidas para el rol
  const visibles = opciones.filter((o) => puedeVer(usuario?.rol, o.destino || 'inicio'))

  useEffect(() => {
    const cerrarAlPulsarFuera = (evento) => {
      if (contenedorRef.current && !contenedorRef.current.contains(evento.target)) {
        onCambiarAbierto(false)
      }
    }

    document.addEventListener('pointerdown', cerrarAlPulsarFuera)
    return () => document.removeEventListener('pointerdown', cerrarAlPulsarFuera)
  }, [onCambiarAbierto])

  return (
    <div className={styles.contenedor} ref={contenedorRef}>
      <button
        type="button"
        className={`${styles.boton} ${abierto ? styles.botonAbierto : ''}`}
        aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'}
        aria-expanded={abierto}
        onClick={() => onCambiarAbierto(!abierto)}
      >
        <Icono nombre="menu" size={24} />
      </button>

      <nav className={`${styles.lista} ${abierto ? styles.abierta : ''}`}>
        {visibles.map(({ destino, texto, icono, end }) => (          //visibles en vez de opciones
          <NavLink
            key={destino}
            to={ruta(destino)}
            end={end}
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