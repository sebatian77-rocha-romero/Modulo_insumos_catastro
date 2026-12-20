import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import styles from '../componentes/Elementos.module.css'
import { Btn_secundario, Estado } from '../componentes/Elementos'
import { TablaDatos } from '../componentes/tabla_insumos'
import Encabezado from '../componentes/Encabezado'
import { api } from '../../api'
import { folio, fechaCorta, textoEstado } from './SolicitudUTIL'

const columnas = [
  { titulo: 'Insumo', campo: 'nombre' },
  { titulo: 'Solicitado', campo: 'cantidad_solicitada' },
  { titulo: 'Entregado', campo: 'cantidad_entregada' },
]

export default function DetalleSolicitud() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [sol, setSol] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api(`/solicitudes/${id}`).then(setSol).catch((e) => setError(e.message))
  }, [id])

  if (error) return <p role="alert">{error}</p>
  if (!sol) return <p className={styles.textoSuave}>Cargando...</p>

  return (
    <>
      <Encabezado icono="solicitudes" titulo={`Solicitud ${folio(sol.id_solicitud)}`} />
      <section className={styles.panel}>
        <div className={styles.cabeceraDetalle}>
          <div>
            <h2 className={styles.tituloPanel}>{sol.departamento}</h2>
            <p className={styles.textoSuave}>
              Solicitó {sol.solicitante} · {fechaCorta(sol.fecha_solicitud)}
            </p>
            {sol.folio_vale && <p className={styles.textoSuave}>Vale: {sol.folio_vale} · {fechaCorta(sol.fecha_entrega)}</p>}
            {sol.observaciones && <p className={styles.textoSuave}>Observaciones: {sol.observaciones}</p>}
            {sol.motivo_rechazo && <p role="alert">Motivo del rechazo: {sol.motivo_rechazo}</p>}
          </div>
          <Estado tipo={sol.estado === 'entregada' ? 'exito' : 'aviso'}>{textoEstado[sol.estado]}</Estado>
        </div>

        <TablaDatos columnas={columnas} items={sol.lineas.map((l) => ({ ...l, id: l.id_insumo }))} />

        <div className={styles.botones}>
          <Btn_secundario tipo="secundario" onClick={() => navigate('/solicitudes')}>Volver</Btn_secundario>
          {sol.folio_vale && <Btn_secundario tipo="secundario" onClick={() => window.print()}>Imprimir vale</Btn_secundario>}
        </div>
      </section>
    </>
  )
}