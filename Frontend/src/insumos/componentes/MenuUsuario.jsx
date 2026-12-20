import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import Icono from './Icono'
import barra from '../ModuloInsumos.module.css'      
import styles from './MenuUsuario.module.css'

export default function MenuUsuario() {
  const { usuario, cerrarSesion } = useAuth()
  const navigate = useNavigate()
  const [abierto, setAbierto] = useState(false)
  const contenedorRef = useRef(null)

  //se cierra al pulsar fuera del menú o con la tecla Escape
  useEffect(() => {
    const fuera = (e) => {
      if (contenedorRef.current && !contenedorRef.current.contains(e.target)) setAbierto(false)
    }
    const escape = (e) => { if (e.key === 'Escape') setAbierto(false) }
    document.addEventListener('pointerdown', fuera)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', fuera)
      document.removeEventListener('keydown', escape)
    }
  }, [])

  function salir() {
    setAbierto(false)
    cerrarSesion()
    navigate('/login', { replace: true })
  }

  const nombre = usuario?.nombre ?? 'Usuario'
  const rol = usuario?.rol ?? ''
  const rolTexto = rol ? rol.charAt(0).toUpperCase() + rol.slice(1) : ''

  return (
    <div className={styles.contenedor} ref={contenedorRef}>
      <button
        type="button"
        className={`${barra.usuario} ${styles.disparador}`}
        aria-haspopup="menu"
        aria-expanded={abierto}
        aria-label="Menú de usuario"
        onClick={() => setAbierto(!abierto)}
      >
        <span className={barra.avatar}><Icono nombre="usuario" size={17} /></span>
        <span>{nombre}</span>
      </button>

      {abierto && (
        <div className={styles.menu} role="menu">
          <div className={styles.datos}>
            <span className={styles.avatarGrande}><Icono nombre="usuario" size={26} /></span>
            <div className={styles.texto}>
              <strong className={styles.nombre}>{nombre}</strong>
              {rolTexto && <span className={styles.rol}>{rolTexto}</span>}
            </div>
          </div>
          <button type="button" role="menuitem" className={styles.salir} onClick={salir}>
            Cerrar sesión
          </button>
        </div>
      )}
    </div>
  )
}