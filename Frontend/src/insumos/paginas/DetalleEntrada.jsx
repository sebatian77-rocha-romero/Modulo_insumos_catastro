import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { api } from '../../api'

export default function DetalleEntrada() {
  const { id } = useParams()        // el :id de la URL
  const navigate = useNavigate()
  const [entrada, setEntrada] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    async function cargar() {
      try {
        setEntrada(await api(`/entradas/${id}`))
      } catch (err) {
        setError(err.message)     // aquí llega el 404 "La entrada no existe..."
      }
    }
    cargar()
  }, [id])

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