import { Routes, Route } from 'react-router-dom'
import styles from './ModuloInsumos.module.css'
import { RutaBaseProvider } from './RutaBase'
import MenuLateral from './componentes/Menu'
import Inicio from './paginas/Inicio'
import Insumos from './paginas/Insumos'
import Entradas from './paginas/Entradas'
import Salidas from './paginas/Salidas'
import Reportes from './paginas/Reportes'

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
            <Route path="*" element={<p style={{ color: 'white' }}>Esa pantalla no existe.</p>} />
          </Routes>
        </main>
      </div>
    </RutaBaseProvider>
  )
}