import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import styles from '../componentes/Elementos.module.css'
import { Btn_agregar, TarjetaSolicitud, AccionesFila } from '../componentes/Elementos'
import Encabezado from '../componentes/Encabezado'
import { api, cargarTodos } from '../../api'
import { useAuth } from '../../auth/AuthContext'
import { folio, fechaCorta, estadoTarjeta } from './SolicitudUTIL'

const PESTANAS = [
  { clave: 'todas', texto: 'Todas', coincide: () => true },
  { clave: 'pendientes', texto: 'Pendientes', coincide: (s) => s.estado === 'pendiente' },
  { clave: 'aprobadas', texto: 'Aprobadas', coincide: (s) => ['autorizada', 'parcial'].includes(s.estado) },
  { clave: 'entregadas', texto: 'Entregadas', coincide: (s) => s.estado === 'entregada' },
  { clave: 'rechazadas', texto: 'Rechazadas', coincide: (s) => s.estado === 'rechazada' },
]

const ROLES_CREAN = ['supervisor', 'administrador', 'administrativo']

export default function Solicitudes() {
  const navigate = useNavigate()
  const { usuario } = useAuth()
  const puedeCrear = ROLES_CREAN.includes(usuario?.rol)
  const [solicitudes, setSolicitudes] = useState([])
  const [pestana, setPestana] = useState('todas')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function cargar() {
      try {
        const datos = await cargarTodos('/solicitudes')
        setSolicitudes(datos)
      } catch (err) {
        setError(err.message)
      } finally {
        setCargando(false)
      }
    }
    cargar()
  }, [])

  const visibles = solicitudes.filter(PESTANAS.find((p) => p.clave === pestana).coincide)

  return (
    <>
      <Encabezado icono="solicitudes" titulo="Solicitudes" />
      <section className={styles.panel}>
        <div className={styles.pestanas}>
          {PESTANAS.map((p) => (
            <Btn_agregar key={p.clave} tipo={p.clave === pestana ? 'primario' : 'secundario'}
              onClick={() => setPestana(p.clave)}>
              {p.texto} ({solicitudes.filter(p.coincide).length})
            </Btn_agregar>
          ))}
          {puedeCrear && (
            <span className={styles.empujar}>
              <Btn_agregar onClick={() => navigate('/solicitudes/nueva')}>+ Nueva solicitud</Btn_agregar>
            </span>
          )}
        </div>

        {error && <p role="alert">{error}</p>}
        {cargando && <p className={styles.textoSuave}>Cargando...</p>}
        {!cargando && visibles.length === 0 && (
          <p className={styles.textoSuave}>No hay solicitudes en esta categoría.</p>
        )}

        <div className={styles.lista}>
          {visibles.map((s) => (
            <TarjetaSolicitud
              key={s.id_solicitud}
              folio={s.folio_vale || folio(s.id_solicitud)}
              fecha={fechaCorta(s.fecha_solicitud)}
              titulo={s.departamento}
              detalle={`${s.total_lineas} insumo(s) · ${s.solicitante}`}
              estado={estadoTarjeta(s.estado)}
            >
              <AccionesFila acciones={[{
                icono: 'ver', etiqueta: 'Ver detalle',
                onClick: () => navigate(`/solicitudes/${s.id_solicitud}`),
              }]} />
            </TarjetaSolicitud>
          ))}
        </div>
      </section>
    </>
  )
}