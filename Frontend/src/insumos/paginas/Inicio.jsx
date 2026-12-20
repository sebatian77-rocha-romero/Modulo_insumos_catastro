import { useEffect, useState } from 'react'
import styles from '../ModuloInsumos.module.css'
import { Card } from '../componentes/Cards'
import Icono from '../componentes/Icono'
import { Estado, GraficaBarras, TemaSwitch } from '../componentes/Elementos'
import { TablaDatos } from '../componentes/tabla_insumos'
import { SectionHeader, SectionContainer_h, SectionContent } from '../componentes/Sections'
import { api } from '../../api'
import { useAuth } from '../../auth/AuthContext'
import MenuUsuario from '../componentes/MenuUsuario'


const TIPO = { entrada: 'Entrada', salida: 'Salida', ajuste: 'Ajuste' }
const TIPO_COLOR = { entrada: 'exito', salida: 'neutro', ajuste: 'aviso' }

const columnasBajos = [
  { titulo: 'Insumo', campo: 'nombre' },
  { titulo: 'Existencia', campo: 'existencia' },
  { titulo: 'Mínimo', campo: 'minimo' },
  {
    titulo: 'Estado',
    render: (f) => (
      <Estado tipo={f.existencia <= 0 ? 'peligro' : 'aviso'}>
        {f.existencia <= 0 ? 'Sin stock' : 'Stock bajo'}
      </Estado>
    ),
  },
]

const columnasMovimientos = [
  { titulo: 'Fecha', campo: 'fecha' },
  { titulo: 'Tipo', render: (f) => <Estado tipo={TIPO_COLOR[f.tipo] ?? 'neutro'}>{TIPO[f.tipo] ?? f.tipo}</Estado> },
  { titulo: 'Insumo', campo: 'insumo' },
  { titulo: 'Cantidad', campo: 'cantidad' },
]

function Kpi({ color, icono, texto, numero, detalle }) {
  return (
    <Card color={color}>
      <div className={`${styles.kpi} ${styles[`kpi_${color}`]}`}>
        <div className={styles.kpiCabecera}>
          <span className={styles.kpiIcono}><Icono nombre={icono} size={50} /></span>
          <span className={styles.kpiTexto}>{texto}</span>
        </div>
        <strong className={styles.kpiNumero}>{numero}</strong>
        <span className={styles.kpiDetalle}>{detalle}</span>
      </div>
    </Card>
  )
}

export default function Inicio() {
  const { usuario } = useAuth()
  const [datos, setDatos] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api('/reportes/resumen').then(setDatos).catch((e) => setError(e.message))
  }, [])

  const porcentaje = (n) => datos && datos.activos > 0 ? `${Math.round((n / datos.activos) * 100)}% del inventario` : '—'

  const num = (n) => (datos ? n : '...')

  const grafica = (datos?.por_categoria ?? []).map((c) => ({ etiqueta: c.categoria, valor: c.existencia }))
  const bajos = (datos?.bajos ?? []).map((b) => ({ ...b, id: b.nombre }))
  const movimientos = (datos?.movimientos ?? []).map((m, i) => ({
    id: i,
    tipo: m.tipo,
    insumo: m.insumo,
    cantidad: `${m.tipo === 'salida' ? '−' : '+'}${m.cantidad}`,
    fecha: new Date(m.fecha).toLocaleDateString('es-MX', { day: '2-digit', month: 'short' }),
  }))

  return (
    <>
      <div className={styles.topBar}>
        <TemaSwitch />
        <MenuUsuario />
      </div>

      <SectionHeader className={styles.encabezado_sin_icono}>
        <h1 className={styles.titulo}>Módulo de Insumos</h1>
        <p className={styles.subtitulo}>Resumen general de insumos, stock y movimientos</p>
      </SectionHeader>

      {error && <p role="alert">{error}</p>}

      <SectionContainer_h className={styles.tarjetas}>
        <Kpi color="azul" icono="insumos" texto="Insumos activos"
          numero={num(datos?.activos)} detalle="Registrados en el catálogo" />
        <Kpi color="verde" icono="autorizaciones" texto="Disponibles"
          numero={num(datos?.disponibles)} detalle={porcentaje(datos?.disponibles)} />
        <Kpi color="naranja" icono="alerta" texto="Con stock bajo"
          numero={num(datos?.stock_bajo)}
          detalle={datos?.stock_bajo ? 'Conviene reponer pronto' : 'Todo en orden'} />
        <Kpi color="rojo" icono="agotado" texto="Sin existencias"
          numero={num(datos?.sin_stock)}
          detalle={datos?.sin_stock ? 'Requieren reposición urgente' : 'Ningún insumo agotado'} />
      </SectionContainer_h>

      <div className={styles.rejillaInicio}>
        <SectionContent className={`${styles.panel} ${styles.panelInicio}`}>
          <h2 className={styles.tituloPanel}>Stock por categoría</h2>
          <p>Piezas en existencia, agrupadas por categoría.</p>
          {grafica.length > 0
            ? <GraficaBarras titulo="Stock por categoría" datos={grafica} alto={300} />
            : <p>Aún no hay insumos registrados.</p>}
        </SectionContent>

        <SectionContent className={`${styles.panel} ${styles.panelInicio}`}>
          <h2 className={styles.tituloPanel}>Insumos con stock bajo</h2>
          <TablaDatos columnas={columnasBajos} items={bajos}
            cargando={!datos && !error} vacio="Todo el inventario está por encima de su mínimo"
            className={styles.tablaInicio} />
        </SectionContent>

        <SectionContent className={`${styles.panel} ${styles.panelInicio}`}>
          <h2 className={styles.tituloPanel}>Últimos movimientos</h2>
          <TablaDatos columnas={columnasMovimientos} items={movimientos}
            cargando={!datos && !error} vacio="Aún no hay movimientos"
            className={styles.tablaInicio} />
        </SectionContent>
      </div>
    </>
  )
}