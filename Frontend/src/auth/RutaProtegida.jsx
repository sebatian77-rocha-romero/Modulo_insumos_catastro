import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from './AuthContext'

export default function RutaProtegida() {
  const { usuario } = useAuth()

  // Sin sesión: manda al login. Con sesión: deja pasar a las rutas de adentro.
  if (!usuario) {
    return <Navigate to="/login" replace />
  }
  return <Outlet />
}