import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Encabezado from '../componentes/Encabezado'
import { Btn_agregar } from '../componentes/Elementos';

const LINEAS_EJEMPLO = [
  { id: 1, insumo: 'Papel bond tamaño carta', cantidad: 40, unidad: 'caja', costo: 85 },
  { id: 2, insumo: 'Folders manila', cantidad: 20, unidad: 'pieza', costo: 12.5 },
  { id: 3, insumo: '', detectado: 'PLUMA BIC AZ C/12', cantidad: 100, unidad: 'pieza', costo: 6.8 },
];

export default function NuevaEntrada() {
  const navigate = useNavigate();
  const [paso, setPaso] = useState('inicio'); // 'inicio' | 'revisar'
  const [archivos, setArchivos] = useState([]);
  const [datos, setDatos] = useState({ proveedor: '', tipo: 'Factura (CFDI)', folio: '', uuid: '', emision: '', entrega: '' });
  const [lineas, setLineas] = useState([]);

  const cambiar = (campo) => (e) => setDatos({ ...datos, [campo]: e.target.value });
  const cambiarLinea = (id, campo, valor) =>
    setLineas(lineas.map((l) => (l.id === id ? { ...l, [campo]: valor } : l)));
  const quitarLinea = (id) => setLineas(lineas.filter((l) => l.id !== id));

  // Simula "el OCR/XML ya leyó el comprobante"
  const procesar = (e) => {
    setArchivos([...e.target.files]);
    setDatos({ ...datos, proveedor: 'Papelería Central', folio: 'A-10234', emision: '03/11/2026', entrega: '04/11/2026' });
    setLineas(LINEAS_EJEMPLO);
    setPaso('revisar');
  };
  const manual = () => { setLineas([{ id: 1, insumo: '', cantidad: 1, unidad: '', costo: 0 }]); setPaso('revisar'); };

  const total = lineas.reduce((s, l) => s + l.cantidad * l.costo, 0);
  const sinAsignar = lineas.filter((l) => !l.insumo).length;

  if (paso === 'inicio') {
    return (
      <>
        <Encabezado titulo="Nueva entrada" icono="entradas" />
        <h3>¿Cómo quieres registrar el comprobante?</h3>
        <div>
          <label>Escanear comprobante (JPG, PNG o PDF){' '}
            <input type="file" accept="image/*,.pdf" multiple onChange={procesar} />
          </label>
        </div>
        <div>
          <label>Subir XML (CFDI){' '}
            <input type="file" accept=".xml" onChange={procesar} />
          </label>
        </div>
        <Btn_agregar onClick={manual}>Captura manual</Btn_agregar>
        <p>La entrada se guarda como pendiente. El stock sube cuando otra persona la valida.</p>
      </>
    );
  }

  return (
    <>
      <Encabezado titulo="Nueva entrada: revisar datos" icono="entradas" />
      {archivos.length > 0 && <p>Archivos: {archivos.map((a) => a.name).join(', ')}</p>}

      <h3>Datos del comprobante</h3>
      <input placeholder="Proveedor" value={datos.proveedor} onChange={cambiar('proveedor')} />
      <select value={datos.tipo} onChange={cambiar('tipo')}>
        <option>Factura (CFDI)</option><option>Ticket</option><option>Remisión</option>
      </select>
      <input placeholder="Folio" value={datos.folio} onChange={cambiar('folio')} />
      <input placeholder="UUID (opcional)" value={datos.uuid} onChange={cambiar('uuid')} />
      <input placeholder="Fecha de emisión" value={datos.emision} onChange={cambiar('emision')} />
      <input placeholder="Fecha de entrega" value={datos.entrega} onChange={cambiar('entrega')} />

      <h3>Insumos recibidos</h3>
      {lineas.map((l) => (
        <div key={l.id}>
          <input placeholder="Insumo" value={l.insumo} onChange={(e) => cambiarLinea(l.id, 'insumo', e.target.value)} />
          {!l.insumo && l.detectado && <small> Sin asignar · el comprobante dice: «{l.detectado}»</small>}
          <input type="number" value={l.cantidad} onChange={(e) => cambiarLinea(l.id, 'cantidad', +e.target.value)} />
          <input type="number" value={l.costo} onChange={(e) => cambiarLinea(l.id, 'costo', +e.target.value)} />
          <span>${(l.cantidad * l.costo).toFixed(2)}</span>
          <Btn_agregar onClick={() => quitarLinea(l.id)}>Quitar</Btn_agregar>
        </div>
      ))}
      <Btn_agregar onClick={() => setLineas([...lineas, { id: Date.now(), insumo: '', cantidad: 1, unidad: '', costo: 0 }])}>+ Agregar insumo</Btn_agregar>

      <p>Total: <b>${total.toFixed(2)}</b></p>
      {sinAsignar > 0 && <p>Falta asignar {sinAsignar} insumo(s).</p>}

      <Btn_agregar onClick={() => navigate('/insumos/entradas')}>Cancelar</Btn_agregar>
      <Btn_agregar disabled={sinAsignar > 0 || lineas.length === 0} onClick={() => navigate('/insumos/entradas')}>Guardar entrada</Btn_agregar>
    </>
  );
}