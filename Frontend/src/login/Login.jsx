import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import styles from './Login.module.css'

export default function Login() {
  const { usuario, iniciarSesion } = useAuth()
  const [nombre, setNombre] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  if (usuario) {
    return <Navigate to="/" replace />
  }

  async function enviar(evento) {
    evento.preventDefault()
    setError('')
    setCargando(true)

    const correcto = await iniciarSesion(nombre, contrasena)

    setCargando(false)
    if (!correcto) {
      setError('Usuario o contraseña incorrectos')
    }

  }

  return (
    <main className={styles.pagina}>
      <form className={styles.tarjeta} onSubmit={enviar}>
        <h1 className={styles.titulo}>SICIC Insumos</h1>
        <p className={styles.subtitulo}>Inicia sesión para continuar</p>

        <label className={styles.etiqueta} htmlFor="usuario">Usuario</label>
        <input
          id="usuario"
          className={styles.campo}
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          autoComplete="username"
          required
        />

        <label className={styles.etiqueta} htmlFor="contrasena">Contraseña</label>
        <input
          id="contrasena"
          type="password"
          className={styles.campo}
          value={contrasena}
          onChange={(e) => setContrasena(e.target.value)}
          autoComplete="current-password"
          required
        />

        {error && <p className={styles.error} role="alert">{error}</p>}

        <button className={styles.boton} type="submit" disabled={cargando}>
          {cargando ? 'Entrando...' : 'Entrar'}
        </button>


      </form>
    </main>
  )
}  