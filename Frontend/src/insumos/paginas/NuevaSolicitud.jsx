import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import styles from '../componentes/Elementos.module.css'
import { Btn_agregar, Btn_secundario, Campo } from '../componentes/Elementos'
import Encabezado from '../componentes/Encabezado'
import { api, cargarTodos } from '../../api'

const lista = (d) => (Array.isArray(d) ? d : d?.items ?? [])
const nuevaLinea = () => ({ uid: Date.now() + Math.random(), id_insumo: '', cantidad: '' })

export default function NuevaSolicitud() {
  const navigate = useNavigate()
  const [insumos, setInsumos] = useState([])
  const [departamentos, setDepartamentos] = useState([])
  const [idDepartamento, setIdDepartamento] = useState('')
  const [observaciones, setObservaciones] = useState('')
  const [lineas, setLineas] = useState([nuevaLinea()])
  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState(false)

  useEffect(() => {
    cargarTodos('/insumos')
      .then((d) => setInsumos(lista(d).filter((i) => i.activo !== false)))
      .catch((e) => setError(e.message))
    // Opcional: si aún no existe /departamentos, el select simplemente no aparece
    cargarTodos('/departamentos')
      .then((d) => setDepartamentos(lista(d).filter((x) => x.activo !== false)))
      .catch(() => {})
  }, [])

  const cambiarLinea = (uid, campo, valor) =>
    setLineas(lineas.map((l) => (l.uid === uid ? { ...l, [campo]: valor } : l)))

  async function guardar() {
    setError('')
    if (lineas.some((l) => !l.id_insumo || !(Number(l.cantidad) > 0))) {
      return setError('Cada línea necesita un insumo y una cantidad mayor a 0')
    }
    const cuerpo = {
      id_departamento: idDepartamento ? Number(idDepartamento) : null,
      observaciones: observaciones.trim() || null,
      lineas: lineas.map((l) => ({ id_insumo: Number(l.id_insumo), cantidad: Number(l.cantidad) })),
    }
    setGuardando(true)
    try {
      await api('/solicitudes', { method: 'POST', body: JSON.stringify(cuerpo) })
      navigate('/solicitudes')
    } catch (err) {
      setError(err.message)
    } finally {
      setGuardando(false)
    }
  }

  return (
    <>
      <Encabezado icono="solicitudes" titulo="Nueva solicitud" />
      <div className={styles.panel}>
        <section className={styles.panel}>
          <div className={styles.cuadricula}>
            {departamentos.length > 0 && (
              <Campo etiqueta="Departamento" id="departamento" tipo="select"
                value={idDepartamento} onChange={(e) => setIdDepartamento(e.target.value)}
                opciones={[{ valor: '', texto: 'Mi departamento' },
                  ...departamentos.map((d) => ({ valor: d.id_departamento, texto: d.nombre }))]} />
            )}
            <Campo etiqueta="Observaciones (opcional)" id="observaciones" tipo="textarea"
              value={observaciones} onChange={(e) => setObservaciones(e.target.value)} />
          </div>
        </section>

        <section className={styles.panel}>
          <div className={styles.cabeceraDetalle}>
            <h2 className={styles.tituloPanel}>Insumos solicitados</h2>
            <Btn_secundario tipo="secundario" onClick={() => setLineas([...lineas, nuevaLinea()])}>
              + Agregar insumo
            </Btn_secundario>
          </div>
          <div className={styles.lista}>
            {lineas.map((l, i) => (
              <div className={styles.tarjeta} key={l.uid}>
                <h3 className={styles.tituloTarjeta}>Insumo {i + 1}</h3>
                <div className={styles.cuadricula}>
                  <Campo etiqueta="Insumo" id={`insumo-${l.uid}`} tipo="select" value={l.id_insumo}
                    onChange={(e) => cambiarLinea(l.uid, 'id_insumo', e.target.value)}
                    opciones={[{ valor: '', texto: 'Elige un insumo' },
                      ...insumos.map((x) => ({ valor: x.id_insumo, texto: `${x.nombre} (disp. ${x.existencia_actual})` }))]} />
                  <Campo etiqueta="Cantidad" id={`cantidad-${l.uid}`} tipo="number" min="1" value={l.cantidad}
                    onChange={(e) => cambiarLinea(l.uid, 'cantidad', e.target.value)} />
                </div>
                {lineas.length > 1 && (
                  <div className={styles.botones}>
                    <Btn_secundario tipo="secundario" onClick={() => setLineas(lineas.filter((x) => x.uid !== l.uid))}>
                      Quitar insumo
                    </Btn_secundario>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {error && <p className={styles.aviso} role="alert">{error}</p>}
        <div className={styles.botones}>
          <Btn_secundario tipo="secundario" onClick={() => navigate('/solicitudes')}>Cancelar</Btn_secundario>
          <Btn_agregar disabled={guardando} onClick={guardar}>
            {guardando ? 'Guardando...' : 'Enviar solicitud'}
          </Btn_agregar>
        </div>
      </div>
    </>
  )
}