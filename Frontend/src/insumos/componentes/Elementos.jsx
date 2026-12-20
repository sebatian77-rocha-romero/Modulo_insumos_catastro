import { useState } from 'react'
import styles from './Elementos.module.css'
import Icono from './Icono'
import { BarraBusqueda } from './tabla_insumos'
import { Fecha_select } from './select_fecha'
import { Barra } from './Sections'

/* ------------------------------------------------------------------
   Estado: etiqueta de color (Disponible, Stock bajo, Pendiente...)
   tipo: 'exito' | 'aviso' | 'peligro' | 'info' | 'neutro' | 'verde'
   <Estado tipo={tipoPorEstado[fila.estado]}>Pendiente</Estado>
------------------------------------------------------------------- */
export function Estado({ tipo = 'neutro', children }) {
  return <span className={`${styles.estado} ${styles['estado_' + tipo]}`}>{children}</span>
}


// Equivalencias para no repetir if/else en cada pantalla
export const tipoPorEstado = {
  pendiente: 'aviso',
  aprobada: 'info',
  entregada: 'exito',
  rechazada: 'peligro',
  disponible: 'exito',
  stock_bajo: 'aviso',
  sin_stock: 'peligro',
  activo: 'exito',
  inactivo: 'neutro',
}

export function cambiarTema(claro) {
  const tema = claro ? 'claro' : 'oscuro'
  localStorage.setItem('tema-modulo-insumos', tema)
  window.dispatchEvent(new CustomEvent('tema-modulo-insumos', { detail: tema }))
}

export function TemaSwitch() {
  const [claro, setClaro] = useState(() => localStorage.getItem('tema-modulo-insumos') === 'claro')

  function alternarTema(evento) {
    const nuevoTemaClaro = evento.target.checked
    setClaro(nuevoTemaClaro)
    cambiarTema(nuevoTemaClaro)
  }

  return (
    <label className={styles.switchTema} title={claro ? 'Cambiar a tema oscuro' : 'Cambiar a tema claro'}>
      <input
        className={styles.switchCheck}
        type="checkbox"
        role="switch"
        checked={claro}
        onChange={alternarTema}
        aria-label={claro ? 'Cambiar a tema oscuro' : 'Cambiar a tema claro'}
      />
      <span className={styles.switchControl} aria-hidden="true" />
    </label>
  )
}

export function Btn_agregar({ tipo = 'primario', children, ...resto }) {
  return (
    <button type="button" className={`${styles.boton_agr} ${styles['boton_' + tipo]}`} {...resto}>
      {children}
    </button>
  )
}

export function Btn_secundario({ tipo = 'rechazar', children, ...resto }) {
  return (
    <button type="button" className={`${styles.boton_agr} ${styles['boton_' + tipo]}`} {...resto}>
      {children}
    </button>
  )
}

export function BarraEntradas({ valor = '', onBuscar, onAgregar }) {
  const [periodo, setPeriodo] = useState('7')

  return (
    <div className={styles.barraEntradas}>
      <div className={styles.busquedaEntrada}>
        <BarraBusqueda valor={valor} onChange={onBuscar} />
      </div>
      <div className={styles.fechaEntrada}>
        <Fecha_select value={periodo} onChange={setPeriodo} />
      </div>
      <div className={styles.botonEntrada}>
        <Btn_agregar onClick={onAgregar}>+ Nuevo</Btn_agregar>
      </div>
    </div>
  )
}

export function Agrupado() {
  return(
    <Barra>
      <BarraFiltros />
      <Btn_agregar />
    </Barra>
  )
}

export function BarraFiltros({ valor, onBuscar, placeholder = 'Buscar...', filtros = [], children }) {
  return (
    <div className={styles.barra}>
      <div className={styles.buscador}>
        <svg className={styles.iconoBuscar} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          <circle cx="11" cy="11" r="6" />
          <path d="M20 20l-4-4" />
        </svg>
        <input
          type="text"
          className={styles.inputBuscar}
          aria-label={placeholder}
          placeholder={placeholder}
          value={valor}
          onChange={(e) => onBuscar && onBuscar(e.target.value)}
        />
      </div>

      {filtros.map((f) => (
        <select
          key={f.etiqueta}
          className={styles.select}
          aria-label={f.etiqueta}
          value={f.valor}
          onChange={(e) => f.onChange && f.onChange(e.target.value)}
        >
          {f.opciones.map((o) => (
            <option key={o.valor} value={o.valor}>{o.texto}</option>
          ))}
        </select>
      ))}

      {children}
    </div>
  )
}

/* ------------------------------------------------------------------
   TarjetaResumen: número grande + texto (Inventario, Inicio)
   <TarjetaResumen numero={38} texto="insumos activos" />
------------------------------------------------------------------- */
export function TarjetaResumen({ numero, texto }) {
  return (
    <div className={styles.resumen}>
      <div className={styles.numero}>{numero}</div>
      <div className={styles.textoResumen}>{texto}</div>
    </div>
  )
}

/* ------------------------------------------------------------------
   GraficaBarras: gráfica de pastel simple sin librerías (Reportes)
   <GraficaBarras titulo="Salidas por mes" datos={[{ etiqueta: 'Jun', valor: 38 }]} />
------------------------------------------------------------------- */
export function GraficaBarras({ datos = [], alto = 260, titulo = 'Gráfica de pastel' }) {
  const colores = ['#3b9bf0', '#55c7a3', '#f7b955', '#a78bfa', '#ef6b73', '#63b3ed', '#e879f9', '#94a3b8']
  const datosValidos = datos
    .map((dato) => ({ ...dato, valor: Math.max(0, Number(dato.valor) || 0) }))
    .filter((dato) => dato.valor > 0)
  const total = datosValidos.reduce((suma, dato) => suma + dato.valor, 0)
  const descripcion = `${titulo}: ` + datosValidos
    .map((dato) => `${dato.etiqueta} ${dato.valor}`)
    .join(', ')

  let acumulado = 0
  const segmentos = datosValidos.map((dato, indice) => {
    const inicio = total > 0 ? (acumulado / total) * 100 : 0
    acumulado += dato.valor
    const fin = total > 0 ? (acumulado / total) * 100 : 0
    const color = dato.color || colores[indice % colores.length]
    return `${color} ${inicio}% ${fin}%`
  })
  const fondo = segmentos.length > 0
    ? `conic-gradient(${segmentos.join(', ')})`
    : '#1a2b47'

  return (
    <div role="img" aria-label={descripcion} className={styles.graficaPastel} style={{ height: alto }}>
      {datosValidos.length > 0 ? (
        <>
          <div className={styles.pastel} style={{ background: fondo }} />
          <div className={styles.leyendaPastel}>
            {datosValidos.map((dato, indice) => {
              const porcentaje = total > 0 ? Math.round((dato.valor / total) * 100) : 0
              const color = dato.color || colores[indice % colores.length]
              return (
                <div key={`${dato.etiqueta}-${indice}`} className={styles.itemLeyenda}>
                  <span className={styles.muestraLeyenda} style={{ background: color }} />
                  <span className={styles.etiquetaLeyenda}>{dato.etiqueta}</span>
                  <strong className={styles.valorLeyenda}>{dato.valor} ({porcentaje}%)</strong>
                </div>
              )
            })}
          </div>
        </>
      ) : (
        <p className={styles.pastelVacio}>No hay datos para mostrar.</p>
      )}
    </div>
  )
}





/* ------------------------------------------------------------------
   Campo: etiqueta + control (Salidas, Autorizaciones, Usuarios)
   <Campo etiqueta="Cantidad" id="cantidad" tipo="number" value={x} onChange={...} />
   <Campo etiqueta="Área" id="area" tipo="select" opciones={[{ valor: 1, texto: 'Sistemas' }]} />
   <Campo etiqueta="Observaciones" id="obs" tipo="textarea" />
------------------------------------------------------------------- */
export function Campo({ etiqueta, id, tipo = 'text', opciones = [], ayuda, ...resto }) {
  return (
    <div className={styles.campo}>
      <label htmlFor={id} className={styles.etiquetaCampo}>{etiqueta}</label>

      {tipo === 'select' ? (
        <select id={id} className={styles.control} {...resto}>
          {opciones.map((o) => (
            <option key={o.valor} value={o.valor}>{o.texto}</option>
          ))}
        </select>
      ) : tipo === 'textarea' ? (
        <textarea id={id} rows={3} className={styles.control} {...resto} />
      ) : (
        <input id={id} type={tipo} className={styles.control} {...resto} />
      )}

      {ayuda && <span className={styles.ayuda}>{ayuda}</span>}
    </div>
  )
}

/* ------------------------------------------------------------------
   TarjetaSolicitud: rectángulo largo de la lista (Solicitudes)
   Los botones van como children, así Solicitudes y Autorizaciones
   comparten la tarjeta pero cada una pone sus acciones.
   <TarjetaSolicitud folio="SOL-0231" fecha="04 nov 2026" titulo="Sistemas"
                     detalle="1 insumo · Tóner negro" estado="pendiente">
     <button>Cancelar</button>
   </TarjetaSolicitud>
------------------------------------------------------------------- */
export function TarjetaSolicitud({ folio, fecha, titulo, detalle, estado, children }) {
  const texto = estado ? estado.charAt(0).toUpperCase() + estado.slice(1) : ''

  return (
    <div className={styles.solicitud}>
      <div className={styles.solFolio}>
        <strong>{folio}</strong>
        <span>{fecha}</span>
      </div>
      <div className={styles.solTexto}>
        <div className={styles.solTitulo}>{titulo}</div>
        <div className={styles.solDetalle}>{detalle}</div>
      </div>
      <Estado tipo={tipoPorEstado[estado]}>{texto}</Estado>
      <div className={styles.acciones}>{children}</div>
    </div>
  )
}

/* ------------------------------------------------------------------
   AccionesFila: botones de ícono (ver, editar, eliminar...)
   Los nombres de icono deben existir en tu Icono.jsx.
   <AccionesFila acciones={[
     { icono: 'editar',   etiqueta: 'Editar',   onClick: () => editar(fila) },
     { icono: 'eliminar', etiqueta: 'Eliminar', onClick: () => borrar(fila), peligro: true },
   ]} />
------------------------------------------------------------------- */
export function AccionesFila({ acciones = [] }) {
  return (
    <div className={styles.acciones}>
      {acciones.map((a) => (
        <button
          key={a.icono}
          type="button"
          className={a.peligro ? styles.botonAccion_B : styles.botonAccion_A}
          aria-label={a.etiqueta}
          title={a.etiqueta}
          onClick={a.onClick}
        >
          <Icono nombre={a.icono} size={20} />
        </button>
      ))}
    </div>
  )
}