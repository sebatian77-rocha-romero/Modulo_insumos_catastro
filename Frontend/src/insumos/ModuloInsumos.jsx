import { Routes, Route } from 'react-router-dom'
import { useEffect, useState } from 'react'
import styles from './ModuloInsumos.module.css'
import { RutaBaseProvider } from './RutaBase'
import Inicio from './paginas/Inicio'
import Insumos from './paginas/Insumos'
import Entradas from './paginas/Entradas'
import Salidas from './paginas/Salidas'
import Reportes from './paginas/Reportes'
import Solicitudes from './paginas/Solicitudes'
import Catalogo from './paginas/admin/Catalogo'
import Usuarios from './paginas/admin/Usuarios'
import Inventario from './paginas/Inventario'
import Autorizaciones from './paginas/admin/Autorizaciones'
import Bitacora from './paginas/Bitacora'
import MenuLateral from './componentes/Menu'
import NuevaEntrada from './paginas/NuevaEntrada'
import DetalleEntrada from './paginas/DetalleEntrada'
import DetalleSolicitud from './paginas/DetalleSolicitud'
import NuevaSolicitud from './paginas/NuevaSolicitud'
import ConteoFisico from './paginas/Conteofisico'


import { Navigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { puedeVer } from '../auth/acceso'

function Protegida({ pantalla, children }) {
  const { usuario } = useAuth()
  return puedeVer(usuario?.rol, pantalla) ? children : <Navigate to="/" replace />
}

export default function ModuloInsumos() {
  const [tema, setTema] = useState(() => localStorage.getItem('tema-modulo-insumos') === 'claro' ? 'claro' : 'oscuro')
  const [menuAbierto, setMenuAbierto] = useState(false)

  useEffect(() => {
    function actualizarTema(evento) {
      setTema(evento.detail)
    }

    window.addEventListener('tema-modulo-insumos', actualizarTema)
    return () => window.removeEventListener('tema-modulo-insumos', actualizarTema)
  }, [])

  return (
    <RutaBaseProvider>
      <div className={styles.fondo} data-tema={tema}>
        <MenuLateral abierto={menuAbierto} onCambiarAbierto={setMenuAbierto} />
        <main className={`${styles.pagina} ${menuAbierto ? styles.paginaMenuAbierto : ''}`}>
          <Routes>
            <Route index element={<Inicio />} />
            <Route path="insumos" element={<Insumos />} />
            <Route path="entradas" element={<Protegida pantalla="entradas"><Entradas /></Protegida>} />
            <Route path="salidas" element={<Protegida pantalla="salidas"><Salidas /></Protegida>} />
            <Route path="reportes" element={<Reportes />} />
            <Route path="solicitudes" element={<Solicitudes />} />
            <Route path="catalogo" element={<Protegida pantalla="catalogo"><Catalogo /></Protegida>} />
            <Route path="usuarios" element={<Protegida pantalla="usuarios"><Usuarios /></Protegida>} />
            <Route path="inventario" element={<Inventario />} />
            <Route path="autorizaciones" element={<Protegida pantalla="autorizaciones"><Autorizaciones /></Protegida>} />
            <Route path="bitacora" element={<Bitacora />} />
            <Route path="entradas/nueva" element={<Protegida pantalla="entradas"><NuevaEntrada /></Protegida>} />
            <Route path="entradas/:id" element={<Protegida pantalla="entradas"><DetalleEntrada /></Protegida>} />
            <Route path="*" element={<p style={{ color: 'white' }}>Esa pantalla no existe.</p>} />
            <Route path="solicitudes" element={<Protegida pantalla="solicitudes"><Solicitudes /></Protegida>} />
            <Route path="solicitudes/nueva" element={<Protegida pantalla="solicitudes"><NuevaSolicitud /></Protegida>} />
            <Route path="solicitudes/:id" element={<Protegida pantalla="solicitudes"><DetalleSolicitud /></Protegida>} />
            <Route path="inventario/conteo" element={<Protegida pantalla="conteo"><ConteoFisico /></Protegida>} />
          </Routes>
        </main>
      </div>
    </RutaBaseProvider>
  )
}