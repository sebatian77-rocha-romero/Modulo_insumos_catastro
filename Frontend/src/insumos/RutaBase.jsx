import { createContext, useContext } from 'react'
import { useLocation, useParams } from 'react-router-dom'

const RutaBaseContext = createContext('/')

// Calcula en qué ruta está montado el módulo (por ejemplo '/' o '/insumos/'),
// para que los enlaces funcionen sin importar dónde lo monte la app anfitriona.
// Se usa dentro de <Route path="/algo/*">: lo que sobra después de la ruta
// ("salidas", "reportes"...) es el "splat" y se le quita al pathname.
export function RutaBaseProvider({ children }) {
  const { pathname } = useLocation()
  const { '*': resto = '' } = useParams()

  const sinResto = resto ? pathname.slice(0, pathname.length - resto.length) : pathname
  const base = sinResto.endsWith('/') ? sinResto : sinResto + '/'

  return <RutaBaseContext.Provider value={base}>{children}</RutaBaseContext.Provider>
}

// Devuelve una función: ruta('salidas') -> '/insumos/salidas'
export function useRuta() {
  const base = useContext(RutaBaseContext)
  return (destino = '') => base + destino
}