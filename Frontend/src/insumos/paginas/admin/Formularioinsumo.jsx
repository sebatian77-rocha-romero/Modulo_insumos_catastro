import { useState } from 'react'
import { api } from '../../../api'
import { Btn_agregar } from '../../componentes/Elementos'
import styles from '../../componentes/Sections.module.css'


export default function FormularioInsumo({ inicial, categorias, unidades, onGuardado, onCancelar }) {
  const editando = Boolean(inicial?.id_insumo)
  const [form, setForm] = useState({
    nombre: inicial?.nombre ?? '',
    codigo: inicial?.codigo ?? '',
    id_categoria: inicial?.id_categoria ?? '',
    id_unidad: inicial?.id_unidad ?? '',
    stock_minimo: inicial?.stock_minimo ?? 0,
    stock_maximo: inicial?.stock_maximo ?? '',
    ubicacion_actual: inicial?.ubicacion_actual ?? '',
    descripcion: inicial?.descripcion ?? '',
  })
  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState(false)

  const cambiar = (campo) => (e) => setForm({ ...form, [campo]: e.target.value })

  async function guardar() {
    setError('')
    if (!form.nombre.trim()) return setError('El nombre del insumo es obligatorio')
    if (!form.id_categoria) return setError('Elige una categoría')
    if (!form.id_unidad) return setError('Elige una unidad')
    if (Number(form.stock_minimo) < 0) return setError('El stock mínimo no puede ser negativo')
    if (form.stock_maximo !== '' && Number(form.stock_maximo) < Number(form.stock_minimo)) {
      return setError('El stock máximo no puede ser menor que el mínimo')
    }

    const cuerpo = {
      nombre: form.nombre.trim(),
      codigo: String(form.codigo).trim() || null,
      id_categoria: Number(form.id_categoria),
      id_unidad: Number(form.id_unidad),
      stock_minimo: Number(form.stock_minimo) || 0,
      stock_maximo: form.stock_maximo === '' ? 0 : Number(form.stock_maximo),
      ubicacion_actual: form.ubicacion_actual.trim() || null,
      descripcion: form.descripcion.trim() || null,
    }

    setGuardando(true)
    try {
      if (editando) {
        await api(`/insumos/${inicial.id_insumo}`, { method: 'PUT', body: JSON.stringify(cuerpo) })
      } else {
        await api('/insumos', { method: 'POST', body: JSON.stringify(cuerpo) })
      }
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
        <h2>{editando ? 'Editar insumo' : 'Nuevo insumo'}</h2>

        <label>Nombre
          <input className={styles.entrada} value={form.nombre} onChange={cambiar('nombre')} />
        </label>

        <label>Código (opcional)
          <input className={styles.entrada} value={form.codigo} onChange={cambiar('codigo')} />
        </label>

        <label>Categoría
          <select className={styles.entrada} value={form.id_categoria} onChange={cambiar('id_categoria')}>
            <option value="">Elige una categoría</option>
            {categorias.filter((c) => c.activo !== false).map((c) => (
              <option key={c.id_categoria} value={c.id_categoria}>{c.nom_categoria}</option>
            ))}
          </select>
        </label>

        <label>Unidad de medida
          <select className={styles.entrada} value={form.id_unidad} onChange={cambiar('id_unidad')}>
            <option value="">Elige una unidad</option>
            {unidades.filter((u) => u.activo !== false).map((u) => (
              <option key={u.id_unidad} value={u.id_unidad}>{u.nombre}</option>
            ))}
          </select>
        </label>

        <label>Stock mínimo
          <input className={styles.entrada} type="number" min="0" value={form.stock_minimo} onChange={cambiar('stock_minimo')} />
        </label>

        <label>Stock máximo
          <input className={styles.entrada} type="number" min="0" value={form.stock_maximo} onChange={cambiar('stock_maximo')} />
        </label>

        <label>Ubicación (opcional)
          <input className={styles.entrada} value={form.ubicacion_actual} onChange={cambiar('ubicacion_actual')} />
        </label>

        <label>Descripción (opcional)
          <textarea className={styles.entrada} rows={3} value={form.descripcion} onChange={cambiar('descripcion')} />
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