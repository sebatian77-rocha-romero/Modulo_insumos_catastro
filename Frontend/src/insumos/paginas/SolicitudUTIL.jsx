export const folio = (id) => `SOL-${String(id).padStart(4, '0')}`

export const fechaCorta = (iso) =>
  iso ? new Date(iso).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' }) : ''

// El backend usa autorizada/parcial; tus tarjetas conocen "aprobada"
export const estadoTarjeta = (estado) =>
  estado === 'autorizada' || estado === 'parcial' ? 'aprobada' : estado

export const textoEstado = {
  pendiente: 'Pendiente', autorizada: 'Autorizada', parcial: 'Entrega parcial',
  entregada: 'Entregada', rechazada: 'Rechazada',
}