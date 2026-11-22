import { Routes, Route } from 'react-router-dom'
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
import FormularioInsumo from './paginas/admin/Formularioinsumo'


export default function ModuloInsumos() {
  return (
    <RutaBaseProvider>
      <div className={styles.fondo}>
        <MenuLateral />
        <main className={styles.pagina}>
          <Routes>
            <Route index element={<Inicio />} />
            <Route path="insumos" element={<Insumos />} />
            <Route path="entradas" element={<Entradas />} />
            <Route path="salidas" element={<Salidas />} />
            <Route path="reportes" element={<Reportes />} />
            <Route path="solicitudes" element={<Solicitudes />} />
            <Route path="catalogo" element={<Catalogo />} />
            <Route path="usuarios" element={<Usuarios />} />
            <Route path="inventario" element={<Inventario />} />
            <Route path="autorizaciones" element={<Autorizaciones />} />
            <Route path="bitacora" element={<Bitacora />} />
            <Route path="entradas/nueva" element={<NuevaEntrada />} />
            <Route path="entradas/:id" element={<DetalleEntrada />} />
            <Route path="*" element={<p style={{ color: 'white' }}>Esa pantalla no existe.</p>} />
          </Routes>
        </main>
      </div>
    </RutaBaseProvider>
  )
}