import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Encabezado from '../componentes/Encabezado'
import { Btn_agregar } from '../componentes/Elementos';
import { api } from '../../api';

const lista = (d) => (Array.isArray(d) ? d : d?.items ?? [])
const nuevaLinea = () => ({ uid: Date.now() + Math.random(), id_insumo: '', cantidad: '', costo_unitario: '' })

const FORM_INICIAL = {
  tipo_comprobante: 'Factura (CFDI)',
  id_proveedor: '',
  uuid_cfdi: '',
  folio: '',
  fecha_emision: '',
  monto_total: '',
  metodo_pago: '',
  ubicacion_original_fisico: '',
  notas: '',
  fecha_entrega: '',
  observaciones: '',
}


export default function NuevaEntrada() {
  const navigate = useNavigate();
  const [paso, setPaso] = useState('inicio'); // 'inicio' | 'revisar'
  const [archivos, setArchivos] = useState([])
  const [form, setForm] = useState(FORM_INICIAL)
  const [lineas, setLineas] = useState([nuevaLinea()])
  const [proveedores, setProveedores] = useState([])
  const [insumos, setInsumos] = useState([])
  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState(false)

  useEffect(() => {
    async function cargarListas() {
      try {
        const [p, i] = await Promise.all([api('/proveedores'), api('/insumos?por_pagina=100')])
        setProveedores(lista(p).filter((x) => x.activo !== false))
        setInsumos(lista(i).filter((x) => x.activo !== false))
      } catch (err) {
        setError(err.message)
      }
    }
    cargarListas()
  }, [])

  const cambiar = (campo) => (e) => setForm({ ...form, [campo]: e.target.value })
  const cambiarLinea = (uid, campo, valor) =>
    setLineas(lineas.map((l) => (l.uid === uid ? { ...l, [campo]: valor } : l)))
  const quitarLinea = (uid) => setLineas(lineas.filter((l) => l.uid !== uid))

  const totalLineas = lineas.reduce(
    (suma, l) => suma + (Number(l.cantidad) || 0) * (Number(l.costo_unitario) || 0), 0
  )

  function elegirArchivos(e) {
    setArchivos([...e.target.files])   // OCR/XML: pendiente, por ahora solo guarda los nombres
    setPaso('revisar')
  }

  async function guardar() {
    setError('')
    if (!form.id_proveedor) return setError('Elige un proveedor')
    if (lineas.some((l) => !l.id_insumo || !(Number(l.cantidad) > 0))) {
      return setError('Cada insumo necesita un insumo elegido y una cantidad mayor a 0')
    }

    const cuerpo = {
      tipo_comprobante: form.tipo_comprobante,
      id_proveedor: Number(form.id_proveedor),
      uuid_cfdi: form.uuid_cfdi.trim() || null,
      folio: form.folio.trim() || null,
      fecha_emision: form.fecha_emision,
      monto_total: form.monto_total === '' ? totalLineas : Number(form.monto_total),
      metodo_pago: form.metodo_pago || null,
      ubicacion_original_fisico: form.ubicacion_original_fisico.trim() || null,
      notas: form.notas.trim() || null,
      fecha_entrega: form.fecha_entrega,
      observaciones: form.observaciones.trim() || null,
      lineas: lineas.map((l) => ({
        id_insumo: Number(l.id_insumo),
        cantidad: Number(l.cantidad),
        costo_unitario: Number(l.costo_unitario) || 0,
      })),
    }

    setGuardando(true)
    try {
      await api('/entradas', { method: 'POST', body: JSON.stringify(cuerpo) })
      navigate('/entradas')
    } catch (err) {
      setError(err.message)
    } finally {
      setGuardando(false)
    }
  }

  if (paso === 'inicio') {
    return (
      <>
        <Encabezado titulo="Nueva entrada" icono="entradas" />
        <h3>¿Cómo quieres registrar el comprobante?</h3>
        <div>
          <label>Escanear comprobante (JPG, PNG o PDF){' '}
            <input type="file" accept="image/*,.pdf" multiple onChange={elegirArchivos} />
          </label>
        </div>
        <div>
          <label>Subir XML (CFDI){' '}
            <input type="file" accept=".xml" onChange={elegirArchivos} />
          </label>
        </div>
        <Btn_agregar onClick={() => setPaso('revisar')}>Captura manual</Btn_agregar>
        <p>La entrada se guarda como pendiente. El stock sube cuando otra persona la valida.</p>
      </>
    )
  }

  return (
    <>
      <Encabezado titulo="Nueva entrada: revisar datos" icono="entradas" />
      {archivos.length > 0 && <p>Archivos: {archivos.map((a) => a.name).join(', ')}</p>}

      <h3>Datos del comprobante</h3>
      <select value={form.id_proveedor} onChange={cambiar('id_proveedor')}>
        <option value="">Elige un proveedor</option>
        {proveedores.map((p) => (
          <option key={p.id_proveedor} value={p.id_proveedor}>{p.nombre_comercial}</option>
        ))}
      </select>
      <select value={form.tipo_comprobante} onChange={cambiar('tipo_comprobante')}>
        <option>Factura (CFDI)</option><option>Ticket</option><option>Remisión</option>
      </select>
      <input placeholder="Folio" value={form.folio} onChange={cambiar('folio')} />
      <input placeholder="UUID (opcional, 36 caracteres)" value={form.uuid_cfdi} onChange={cambiar('uuid_cfdi')} />
      <label>Fecha de emisión <input type="date" value={form.fecha_emision} onChange={cambiar('fecha_emision')} /></label>
      <label>Fecha de entrega <input type="date" value={form.fecha_entrega} onChange={cambiar('fecha_entrega')} /></label>
      <input placeholder="Método de pago (opcional)" value={form.metodo_pago} onChange={cambiar('metodo_pago')} />
      <input placeholder="Ubicación del original físico (opcional)" value={form.ubicacion_original_fisico} onChange={cambiar('ubicacion_original_fisico')} />
      <input placeholder="Observaciones (opcional)" value={form.observaciones} onChange={cambiar('observaciones')} />
 
      <h3>Insumos recibidos</h3>
      {lineas.map((l) => (
        <div key={l.uid}>
          <select value={l.id_insumo} onChange={(e) => cambiarLinea(l.uid, 'id_insumo', e.target.value)}>
            <option value="">Elige un insumo</option>
            {insumos.map((i) => (
              <option key={i.id_insumo} value={i.id_insumo}>{i.nombre}</option>
            ))}
          </select>
          <input type="number" min="1" placeholder="Cantidad" value={l.cantidad}
            onChange={(e) => cambiarLinea(l.uid, 'cantidad', e.target.value)} />
          <input type="number" min="0" step="0.01" placeholder="Costo unitario" value={l.costo_unitario}
            onChange={(e) => cambiarLinea(l.uid, 'costo_unitario', e.target.value)} />
          <span>${((Number(l.cantidad) || 0) * (Number(l.costo_unitario) || 0)).toFixed(2)}</span>
          {lineas.length > 1 && <Btn_agregar onClick={() => quitarLinea(l.uid)}>Quitar</Btn_agregar>}
        </div>
      ))}
      <Btn_agregar onClick={() => setLineas([...lineas, nuevaLinea()])}>+ Agregar insumo</Btn_agregar>

      <p>Total de las líneas: <b>${totalLineas.toFixed(2)}</b></p>
      <input type="number" min="0" step="0.01" placeholder="Total del comprobante (si lo dejas vacío, se usa el de las líneas)"
        value={form.monto_total} onChange={cambiar('monto_total')} />

      {error && <p role="alert">{error}</p>}

      <Btn_agregar onClick={() => navigate('/entradas')}>Cancelar</Btn_agregar>
      <Btn_agregar disabled={guardando} onClick={guardar}>
        {guardando ? 'Guardando...' : 'Guardar entrada'}
      </Btn_agregar>
    </>
  )
}