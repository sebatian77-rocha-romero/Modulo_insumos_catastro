import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { api } from '../../api'
import { useAuth } from '../../auth/AuthContext'
import { Btn_agregar, Btn_secundario } from '../componentes/Elementos'
import styles from '../componentes/Sections.module.css'

export default function DetalleEntrada() {
  const { id } = useParams()        // el :id de la URL
  const navigate = useNavigate()
  const [entrada, setEntrada] = useState(null)
  const [error, setError] = useState('')
  const { usuario } = useAuth()
  const puedeActuar = ['administrador', 'administrativo'].includes(usuario?.rol)
  const [errorAccion, setErrorAccion] = useState('')
  const [confirmacion, setConfirmacion] = useState(null)

  async function cargar() {
    try {
      setEntrada(await api(`/entradas/${id}`))
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => { cargar() }, [id])

  async function validar() {
    setErrorAccion('')
    try {
      await api(`/entradas/${id}/validar`, { method: 'POST' })
      await cargar()                  // se actualiza el estado en pantalla
    } catch (err) {
      setErrorAccion(err.message)
    }
  }

  async function cancelar() {
    setErrorAccion('')
    try {
      await api(`/entradas/${id}/cancelar`, { method: 'POST' })
      navigate('/entradas')           // ya no existe: vuelve a la lista (usa tu ruta real)
    } catch (err) {
      setErrorAccion(err.message)
    }
  }

  async function confirmarAccion() {
    const accion = confirmacion
    setConfirmacion(null)
    if (accion === 'validar') await validar()
    if (accion === 'cancelar') await cancelar()
  }

  if (error) return <p role="alert">{error}</p>
  if (!entrada) return <p>Cargando...</p>

  return (
    <section>
      <button onClick={() => navigate(-1)}>← Volver</button>
      <h1>Entrada #{entrada.id_entrada}</h1>

      <p>Proveedor: {entrada.proveedor}</p>
      <p>Comprobante: {entrada.folio || 'Sin folio'} ({entrada.tipo_comprobante})</p>
      <p>Fecha de emisión: {entrada.fecha_emision}</p>
      <p>Fecha de entrega: {entrada.fecha_entrega}</p>
      <p>Registró: {entrada.registro}</p>
      <p>Estado: {entrada.validacion ? 'Validada' : 'Pendiente'}</p>
      {!entrada.validacion && puedeActuar && (
        <>
          <Btn_agregar onClick={() => setConfirmacion('validar')}>Validar</Btn_agregar>
          <Btn_secundario onClick={() => setConfirmacion('cancelar')}>Cancelar entrada</Btn_secundario>
        </>
      )}
      {errorAccion && <p role="alert">{errorAccion}</p>}
      <p>Total: {Number(entrada.monto_total).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' })}</p>

      <h2>Insumos</h2>
      <table>
        <thead>
          <tr><th>Insumo</th><th>Cantidad</th><th>Costo unitario</th><th>Subtotal</th></tr>
        </thead>
        <tbody>
          {entrada.lineas.map((l) => (
            <tr key={l.id_insumo}>
              <td>{l.nombre}</td>
              <td>{l.cantidad}</td>
              <td>{Number(l.costo_unitario).toLocaleString('es-MX')}</td>
              <td>{Number(l.subtotal).toLocaleString('es-MX')}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {confirmacion && (
        <div className={styles.fondo} onClick={() => setConfirmacion(null)}>
          <div
            className={styles.caja}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirmacion-titulo"
            aria-describedby="confirmacion-mensaje"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="confirmacion-titulo" className={styles.confirmacionTitulo}>
              {confirmacion === 'validar' ? 'Validar entrada' : 'Cancelar entrada'}
            </h2>
            <p id="confirmacion-mensaje" className={styles.confirmacionMensaje}>
              {confirmacion === 'validar'
                ? '¿Validar esta entrada? Esto suma las existencias al inventario.'
                : '¿Cancelar esta entrada pendiente? Se eliminará junto con su comprobante.'}
            </p>
            <div className={styles.confirmacionAcciones}>
              <Btn_secundario tipo="secundario" onClick={() => setConfirmacion(null)}>
                Volver
              </Btn_secundario>
              {confirmacion === 'validar' ? (
                <Btn_agregar onClick={confirmarAccion}>Sí, validar</Btn_agregar>
              ) : (
                <Btn_secundario onClick={confirmarAccion}>Sí, cancelar entrada</Btn_secundario>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}