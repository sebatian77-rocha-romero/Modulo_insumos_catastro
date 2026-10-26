import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null)

  async function iniciarSesion(nombre, contrasena) {
    // TEMPORAL: simula la respuesta del backend.
    // Después aquí va un fetch('/api/login', ...) y FastAPI valida las credenciales.
    // Nunca se valida la contraseña en el frontend: cualquiera puede leer ese código.
    await new Promise((resolver) => setTimeout(resolver, 400))

    if (nombre === 'demo' && contrasena === 'demo123') {
      setUsuario({ nombre: 'Demo', rol: 'administrador' })
      return true
    }
    return false
  }

  function cerrarSesion() {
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