import { createContext, useContext, useState, useEffect } from 'react'
import { api } from '../api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {    
    const [usuario, setUsuario] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('usuario'))
    } catch {
      return null
    }
  })

    useEffect(() => {
      if (usuario) {
        api('/auth/me').catch(() => {})   // si da 401, api() limpia todo y redirige
    }
    }, [])

  async function iniciarSesion(nombre, contrasena) {
    try {
      const datos = await api ('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ correo: nombre, contrasena}),
      })
      localStorage.setItem('token', datos.access_token)

      const session = { nombre: datos.nombre, rol: datos.rol }
      localStorage.setItem('usuario', JSON.stringify(session))
      setUsuario(session)
      return true
    } catch {
      return false
    }
  }
  
  function cerrarSesion() {
    localStorage.removeItem('token')
    localStorage.removeItem('usuario')
    setUsuario(null)
  }

  return (
    <AuthContext.Provider value={{ usuario, iniciarSesion, cerrarSesion }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}