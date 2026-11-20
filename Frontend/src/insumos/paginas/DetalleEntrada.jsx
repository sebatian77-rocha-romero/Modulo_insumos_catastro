import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { api } from '../../api'
import { useAuth } from '../../auth/AuthContext'
import { Btn_agregar, Btn_secundario } from '../componentes/Elementos'

export default function DetalleEntrada() {
  const { id } = useParams()        // el :id de la URL
  const navigate = useNavigate()
  const [entrada, setEntrada] = useState(null)
  const [error, setError] = useState('')
  const { usuario } = useAuth()
  const puedeActuar = ['administrador', 'administrativo'].includes(usuario?.rol)
  const [errorAccion, setErrorAccion] = useState('')

  async function cargar() {
    try {
      setEntrada(await api(`/entradas/${id}`))
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => { cargar() }, [id])

  async function validar() {
    if (!window.confirm('¿Validar esta entrada? Esto suma las existencias al inventario.')) return
    setErrorAccion('')
    try {
      await api(`/entradas/${id}/validar`, { method: 'POST' })
      await cargar()                  // se actualiza el estado en pantalla
    } catch (err) {
      setErrorAccion(err.message)
    }
  }

  async function cancelar() {
    if (!window.confirm('¿Cancelar esta entrada pendiente? Se eliminará junto con su comprobante.')) return
    setErrorAccion('')
    try {
      await api(`/entradas/${id}/cancelar`, { method: 'POST' })
      navigate('/entradas')           // ya no existe: vuelve a la lista (usa tu ruta real)
    } catch (err) {
      setErrorAccion(err.message)
    }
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
          <Btn_agregar onClick={validar}>Validar</Btn_agregar>
          <Btn_secundario onClick={cancelar}>Cancelar entrada</Btn_secundario>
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
    </section>
  )
}