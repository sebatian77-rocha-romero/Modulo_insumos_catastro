import { useState } from 'react'
import { api } from '../../../api'
import { Btn_agregar } from '../../componentes/Elementos'
import styles from '../../componentes/Sections.module.css'


export default function FormularioCategoria({ onGuardado, onCancelar }) {
  const [form, setForm] = useState({ nom_categoria: '', descripcion: '', cuenta_contable: '' })
  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState(false)

  const cambiar = (campo) => (e) => setForm({ ...form, [campo]: e.target.value })

  async function guardar() {
    setError('')
    if (!form.nom_categoria.trim()) return setError('El nombre de la categoría es obligatorio')

    const cuerpo = {
      nom_categoria: form.nom_categoria.trim(),
      descripcion: form.descripcion.trim() || null,
      cuenta_contable: form.cuenta_contable.trim() || null,
    }

    setGuardando(true)
    try {
      await api('/categorias', { method: 'POST', body: JSON.stringify(cuerpo) })
      onGuardado()
    } catch (err) {
      setError(err.message)
    } finally {
      setGuardando(false)
    }
  }

  return (
    <div className={styles.fondo} onClick={onCancelar}>
      <div className={styles.caja} onClick={(e) => e.stopPropagation()}>
        <h2>Nueva categoría</h2>

        <label>Nombre
          <input className={styles.entrada} value={form.nom_categoria} onChange={cambiar('nom_categoria')} />
        </label>

        <label>Descripción (opcional)
          <textarea className={styles.entrada} rows={3} value={form.descripcion} onChange={cambiar('descripcion')} />
        </label>

        <label>Cuenta contable (opcional)
          <input className={styles.entrada} value={form.cuenta_contable} onChange={cambiar('cuenta_contable')} />
        </label>

        {error && <p role="alert" style={{ color: '#ff6b6b', margin: 0 }}>{error}</p>}

        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <Btn_agregar tipo="secundario" onClick={onCancelar}>Cancelar</Btn_agregar>
          <Btn_agregar disabled={guardando} onClick={guardar}>
            {guardando ? 'Guardando...' : 'Guardar'}
          </Btn_agregar>
        </div>
      </div>
    </div>
  )
}