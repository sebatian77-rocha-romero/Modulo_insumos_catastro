import { Routes, Route } from 'react-router-dom'
import { AuthProvider, useAuth } from './auth/AuthContext'
import RutaProtegida from './auth/RutaProtegida'
import Login from './login/Login'
import ModuloInsumos from './insumos/ModuloInsumos'

// Conecta la sesión de la app con el módulo. El módulo solo recibe el usuario
// y una función para cerrar sesión; no conoce AuthContext.
function InsumosConSesion() {
  const { usuario, cerrarSesion } = useAuth()
  return <ModuloInsumos usuario={usuario} onCerrarSesion={cerrarSesion} />
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route element={<RutaProtegida />}>
          <Route path="/*" element={<InsumosConSesion />} />
        </Route>
      </Routes>
    </AuthProvider>
  )
}