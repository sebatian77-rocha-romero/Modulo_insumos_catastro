import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Encabezado from '../componentes/Encabezado'
import { Btn_agregar, Btn_secundario, Campo, TarjetaResumen } from '../componentes/Elementos';
import { Fondo_tabla } from '../componentes/Sections';
import { api } from '../../api';
import styles from '../componentes/Elementos.module.css'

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

export default  function NuevaEntrada() {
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
          <section className={styles.panel}>
            <div>
              <h2 className={styles.tituloPanel}>¿Cómo quieres registrar el comprobante?</h2>
              <p className={styles.textoSuave}>
                Puedes cargar un archivo o capturar los datos manualmente.
              </p>
            </div>
            <div className={styles.cuadricula}>
              <div className={styles.tarjeta}>
                <Campo
                  etiqueta="Escanear comprobante (JPG, PNG o PDF)"
                  id="archivo-comprobante"
                  tipo="file"
                  accept="image/*,.pdf"
                  multiple
                  onChange={elegirArchivos}
                />
              </div>
              <div className={styles.tarjeta}>
                <Campo
                  etiqueta="Subir XML (CFDI)"
                  id="archivo-xml"
                  tipo="file"
                  accept=".xml"
                  onChange={elegirArchivos}
                />
              </div>
            </div>
            <div className={styles.botones}>
              <Btn_agregar onClick={() => setPaso('revisar')}>Captura manual</Btn_agregar>
            </div>
            <p className={styles.textoSuave}>
              La entrada se guarda como pendiente. El stock sube cuando otra persona la valida.
            </p>
          </section>
      </>
    )
  }

  return (
    <>
      <Encabezado titulo="Nueva entrada: revisar datos" icono="entradas" />

        <div className={styles.panel}>
          {archivos.length > 0 && (
            <div className={styles.aviso}>
              Archivos seleccionados: {archivos.map((a) => a.name).join(', ')}
            </div>
          )}

          <section className={styles.panel}>
            <h2 className={styles.tituloPanel}>Datos del comprobante</h2>
            <div className={styles.cuadricula}>
              <Campo
                etiqueta="Proveedor"
                id="proveedor"
                tipo="select"
                value={form.id_proveedor}
                onChange={cambiar('id_proveedor')}
                opciones={[
                  { valor: '', texto: 'Elige un proveedor' },
                  ...proveedores.map((p) => ({ valor: p.id_proveedor, texto: p.nombre_comercial })),
                ]}
              />
              <Campo
                etiqueta="Tipo de comprobante"
                id="tipo-comprobante"
                tipo="select"
                value={form.tipo_comprobante}
                onChange={cambiar('tipo_comprobante')}
                opciones={[
                  { valor: 'Factura (CFDI)', texto: 'Factura (CFDI)' },
                  { valor: 'Ticket', texto: 'Ticket' },
                  { valor: 'Remisión', texto: 'Remisión' },
                ]}
              />
              <Campo etiqueta="Folio" id="folio" value={form.folio} onChange={cambiar('folio')} />
              <Campo
                etiqueta="UUID (opcional)"
                id="uuid-cfdi"
                ayuda="Debe contener 36 caracteres."
                value={form.uuid_cfdi}
                onChange={cambiar('uuid_cfdi')}
              />
              <Campo
                etiqueta="Fecha de emisión"
                id="fecha-emision"
                tipo="date"
                value={form.fecha_emision}
                onChange={cambiar('fecha_emision')}
              />
              <Campo
                etiqueta="Fecha de entrega"
                id="fecha-entrega"
                tipo="date"
                value={form.fecha_entrega}
                onChange={cambiar('fecha_entrega')}
              />
              <Campo
                etiqueta="Método de pago (opcional)"
                id="metodo-pago"
                value={form.metodo_pago}
                onChange={cambiar('metodo_pago')}
              />
              <Campo
                etiqueta="Ubicación del original físico (opcional)"
                id="ubicacion-original"
                value={form.ubicacion_original_fisico}
                onChange={cambiar('ubicacion_original_fisico')}
              />
              <Campo
                etiqueta="Observaciones (opcional)"
                id="observaciones"
                tipo="textarea"
                value={form.observaciones}
                onChange={cambiar('observaciones')}
              />
              <Campo
                etiqueta="Notas (opcional)"
                id="notas"
                tipo="textarea"
                value={form.notas}
                onChange={cambiar('notas')}
              />
            </div>
          </section>

          <section className={styles.panel}>
            <div className={styles.cabeceraDetalle}>
              <div>
                <h2 className={styles.tituloPanel}>Insumos recibidos</h2>
                <p className={styles.textoSuave}>Agrega los productos y cantidades de esta entrada.</p>
              </div>
              <Btn_secundario tipo="secundario" onClick={() => setLineas([...lineas, nuevaLinea()])}>
                + Agregar insumo
              </Btn_secundario>
            </div>

            <div className={styles.lista}>
              {lineas.map((l, indice) => (
                <div className={styles.tarjeta} key={l.uid}>
                  <div className={styles.cabeceraTarjeta}>
                    <h3 className={styles.tituloTarjeta}>Insumo {indice + 1}</h3>
                    <span className={styles.textoSuave}>
                      Subtotal: ${((Number(l.cantidad) || 0) * (Number(l.costo_unitario) || 0)).toFixed(2)}
                    </span>
                  </div>
                  <div className={styles.cuadricula}>
                    <Campo
                      etiqueta="Insumo"
                      id={`insumo-${l.uid}`}
                      tipo="select"
                      value={l.id_insumo}
                      onChange={(e) => cambiarLinea(l.uid, 'id_insumo', e.target.value)}
                      opciones={[
                        { valor: '', texto: 'Elige un insumo' },
                        ...insumos.map((i) => ({ valor: i.id_insumo, texto: i.nombre })),
                      ]}
                    />
                    <Campo
                      etiqueta="Cantidad"
                      id={`cantidad-${l.uid}`}
                      tipo="number"
                      min="1"
                      value={l.cantidad}
                      onChange={(e) => cambiarLinea(l.uid, 'cantidad', e.target.value)}
                    />
                    <Campo
                      etiqueta="Costo unitario"
                      id={`costo-${l.uid}`}
                      tipo="number"
                      min="0"
                      step="0.01"
                      value={l.costo_unitario}
                      onChange={(e) => cambiarLinea(l.uid, 'costo_unitario', e.target.value)}
                    />
                  </div>
                  {lineas.length > 1 && (
                    <div className={styles.botones}>
                      <Btn_secundario tipo="secundario" onClick={() => quitarLinea(l.uid)}>
                        Quitar insumo
                      </Btn_secundario>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          <div className={styles.fila}>
            <TarjetaResumen
              numero={`$${totalLineas.toFixed(2)}`}
              texto="Total calculado de las líneas"
            />
            <div className={styles.panel}>
              <Campo
                etiqueta="Total del comprobante (opcional)"
                id="monto-total"
                tipo="number"
                min="0"
                step="0.01"
                ayuda="Si lo dejas vacío, se utilizará el total de las líneas."
                value={form.monto_total}
                onChange={cambiar('monto_total')}
              />
            </div>
          </div>

          {error && <p className={styles.aviso} role="alert">{error}</p>}

          <div className={styles.botones}>
            <Btn_secundario tipo="secundario" onClick={() => navigate('/entradas')}>
              Cancelar
            </Btn_secundario>
            <Btn_agregar disabled={guardando} onClick={guardar}>
              {guardando ? 'Guardando...' : 'Guardar entrada'}
            </Btn_agregar>
          </div>
        </div>

    </>
  )
}