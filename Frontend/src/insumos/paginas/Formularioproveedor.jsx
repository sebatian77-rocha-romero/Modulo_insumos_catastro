import { useState } from 'react'
import { api } from '../../api'
import { Btn_agregar, Btn_secundario, Campo } from '../componentes/Elementos'
import modal from '../componentes/Sections.module.css'

export default function FormularioProveedor({ onGuardado, onCancelar }) {
  const [form, setForm] = useState({
    nombre_comercial: '', razon_social: '', rfc: '', telefono: '', correo: '',
  })
  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState(false)

  const cambiar = (campo) => (e) => setForm({ ...form, [campo]: e.target.value })

  async function guardar() {
    setError('')
    if (form.nombre_comercial.trim().length < 2) return setError('El nombre comercial es obligatorio')
    const rfc = form.rfc.trim().toUpperCase()
    if (rfc && (rfc.length < 12 || rfc.length > 13)) return setError('El RFC debe tener 12 o 13 caracteres')

    const cuerpo = {
      nombre_comercial: form.nombre_comercial.trim(),
      razon_social: form.razon_social.trim() || null,
      rfc: rfc || null,
      telefono: form.telefono.trim() || null,
      correo: form.correo.trim() || null,
    }

    setGuardando(true)
    try {
      const creado = await api('/proveedores', { method: 'POST', body: JSON.stringify(cuerpo) })
      onGuardado(creado)
    } catch (err) {
      setError(err.message)
    } finally {
      setGuardando(false)
    }
  }

  return (
    <div className={modal.fondo} onClick={onCancelar}>
      <div className={modal.caja} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <h2>Nuevo proveedor</h2>

        <Campo etiqueta="Nombre comercial" id="p-nombre" value={form.nombre_comercial} onChange={cambiar('nombre_comercial')} />
        <Campo etiqueta="Razón social (opcional)" id="p-razon" value={form.razon_social} onChange={cambiar('razon_social')} />
        <Campo etiqueta="RFC (opcional)" id="p-rfc" value={form.rfc} onChange={cambiar('rfc')} />
        <Campo etiqueta="Teléfono (opcional)" id="p-tel" value={form.telefono} onChange={cambiar('telefono')} />
        <Campo etiqueta="Correo (opcional)" id="p-correo" value={form.correo} onChange={cambiar('correo')} />

        {error && <p role="alert" style={{ color: '#ff6b6b', margin: 0 }}>{error}</p>}

        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <Btn_secundario tipo="secundario" onClick={onCancelar}>Cancelar</Btn_secundario>
          <Btn_agregar disabled={guardando} onClick={guardar}>{guardando ? 'Guardando...' : 'Guardar'}</Btn_agregar>
        </div>
      </div>
    </div>
  )
}