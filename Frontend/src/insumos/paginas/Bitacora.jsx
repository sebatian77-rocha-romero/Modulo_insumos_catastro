import { useEffect, useState } from 'react'
import styles from '../componentes/Elementos.module.css'
import { Estado, BarraFiltros } from '../componentes/Elementos'
import { TablaDatos } from '../componentes/tabla_insumos'
import { Fondo_tabla } from '../componentes/Sections'
import Encabezado from '../componentes/Encabezado'
import { Paginacion } from '../componentes/Paginacion'
import { api } from '../../api'

const POR_PAGINA = 15

//commo se muestra cada acción que guarda el backend
const ACCIONES = {
  crear_entrada:       { texto: 'Entrada',            tipo: 'exito' },
  validar_entrada:     { texto: 'Validación',         tipo: 'exito' },
  cancelar_entrada:    { texto: 'Cancelación',        tipo: 'peligro' },
  crear_solicitud:     { texto: 'Solicitud',          tipo: 'info' },
  autorizar_solicitud: { texto: 'Autorización',       tipo: 'info' },
  rechazar_solicitud:  { texto: 'Rechazo',            tipo: 'peligro' },
  entregar_solicitud:  { texto: 'Salida',             tipo: 'neutro' },
  crear_usuario:       { texto: 'Alta de usuario',    tipo: 'verde' },
  editar_usuario:      { texto: 'Edición de usuario', tipo: 'verde' },
  cambiar_contrasena:  { texto: 'Contraseña',         tipo: 'verde' },
  activar_usuario:     { texto: 'Activación',         tipo: 'verde' },
  desactivar_usuario:  { texto: 'Baja de usuario',    tipo: 'peligro' },
  abrir_conteo:        { texto: 'Conteo',           tipo: 'info' },
  cerrar_conteo:       { texto: 'Cierre de conteo', tipo: 'exito' },
  subir_archivo:       { texto: 'Adjunto subido',      tipo: 'info' },
  descargar_archivo:   { texto: 'Adjunto descargado',  tipo: 'info' },
}

const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`

const PREFIJOS = { entradas: 'ENT', solicitudes: 'SOL', usuarios: 'USR', insumos: 'INS', inventario_fisico: 'INV', archivos: 'ARC' }

const folioDe = (tabla, id) =>
  id == null ? '—' : `${PREFIJOS[tabla] ?? tabla}-${String(id).padStart(4, '0')}`

const verbo = (accion) => accion.replace(/_/g, ' ')

// cada acción se explica con una frase en lenguaje normal
const DETALLES = {
  crear_solicitud: (a, n) => `Creó una solicitud de ${plural(n?.lineas ?? 0, 'insumo', 'insumos')}`,
  autorizar_solicitud: () => 'Autorizó la solicitud',
  rechazar_solicitud: (a, n) => `Rechazó la solicitud${n?.motivo ? `. Motivo: ${n.motivo}` : ''}`,
  entregar_solicitud: (a, n) =>
    `${n?.estado === 'entregada' ? 'Entregó todo lo solicitado' : 'Hizo una entrega parcial'}` +
    `${n?.folio_vale ? ` · Vale ${n.folio_vale}` : ''}`,
  crear_entrada: () => 'Registró una entrada, pendiente de validar',
  validar_entrada: () => 'Validó la entrada: los insumos se sumaron al inventario',
  cancelar_entrada: () => 'Canceló una entrada pendiente (el inventario no cambió)',
  crear_usuario: (a, n) => `Creó la cuenta ${n?.correo ?? ''}`.trim(),
  editar_usuario: (a, n) => {
    const cambios = []
    if (a?.correo !== n?.correo) cambios.push(`correo (${a?.correo} → ${n?.correo})`)
    if (a?.id_rol !== n?.id_rol) cambios.push('rol')
    if (a?.id_departamento !== n?.id_departamento) cambios.push('departamento')
    return cambios.length ? `Modificó: ${cambios.join(', ')}` : 'Editó los datos del usuario'
  },
  cambiar_contrasena: () => 'Cambió la contraseña del usuario',
  activar_usuario: () => 'Reactivó la cuenta del usuario',
  desactivar_usuario: () => 'Desactivó la cuenta: ya no puede iniciar sesión',
  abrir_conteo: (a, n) => `Abrió el conteo físico de ${n?.periodo ?? 'este periodo'} con ${plural(n?.insumos ?? 0, 'insumo', 'insumos')}`,
  cerrar_conteo: (a, n) => n?.ajustes ? `Cerró el conteo y ajustó ${plural(n.ajustes, 'insumo', 'insumos')}` : 'Cerró el conteo sin ajustes',
  subir_archivo: (a, n) => `Subió el archivo adjunto${n?.nombre ? `: ${n.nombre}` : ''}`,
  descargar_archivo: (a, n) => `Descargó el archivo adjunto${n?.nombre ? `: ${n.nombre}` : ''}`,
}

function detalleDe(e) {
  const frase = DETALLES[e.accion]
  if (frase) return frase(e.valor_anterior, e.valor_nuevo)
  // acción que aún no tiene frase: se muestra su nombre legible
  const texto = verbo(e.accion)
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}

const hace = (dias) => new Date(Date.now() - dias * 86400000).toISOString().slice(0, 10)

export default function Bitacora() {
  const [eventos, setEventos] = useState([])
  const [total, setTotal] = useState(0)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [busqueda, setBusqueda] = useState('')
  const [tabla, setTabla] = useState('')
  const [periodo, setPeriodo] = useState('')
  const [pagina, setPagina] = useState(1)

  // Pide al backend cada vez que cambian filtros o página (con una pequeña espera al escribir)
  useEffect(() => {
    let vigente = true
    const espera = setTimeout(async () => {
      setCargando(true)
      setError('')
      const params = new URLSearchParams({ pagina, por_pagina: POR_PAGINA })
      if (busqueda.trim()) params.set('q', busqueda.trim())
      if (tabla) params.set('tabla', tabla)
      if (periodo) params.set('desde', hace(Number(periodo)))
      try {
        const datos = await api(`/bitacora?${params}`)
        if (!vigente) return
        setEventos(datos.items.map((e) => {
          const def = ACCIONES[e.accion] ?? { texto: verbo(e.accion), tipo: 'neutro' }
          return {
            id: e.id_bitacora,
            fecha: new Date(e.fecha_hora).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' }),
            usuario: e.usuario,
            etiqueta: def.texto,
            tipo: def.tipo,
            detalle: detalleDe(e),
            folio: folioDe(e.tabla_afectada, e.id_registro_afectado),
          }
        }))
        setTotal(datos.total)
      } catch (err) {
        if (vigente) setError(err.message)
      } finally {
        if (vigente) setCargando(false)
      }
    }, 300)
    return () => { vigente = false; clearTimeout(espera) }
  }, [busqueda, tabla, periodo, pagina])

  const columnas = [
    { titulo: 'Fecha y hora', campo: 'fecha' },
    { titulo: 'Usuario', campo: 'usuario' },
    { titulo: 'Acción', render: (f) => <Estado tipo={f.tipo}>{f.etiqueta}</Estado> },
    { titulo: 'Detalle', campo: 'detalle' },
    { titulo: 'Folio', campo: 'folio' },
  ]

  const filtros = [
    {
      etiqueta: 'Módulo',
      valor: tabla,
      onChange: (v) => { setTabla(v); setPagina(1) },
      opciones: [
        { valor: '', texto: 'Todos los módulos' },
        { valor: 'entradas', texto: 'Entradas' },
        { valor: 'solicitudes', texto: 'Solicitudes' },
        { valor: 'usuarios', texto: 'Usuarios' },
        { valor: 'insumos', texto: 'Insumos' },
        { valor: 'archivos', texto: 'Archivos' },
      ],
    },
    {
      etiqueta: 'Periodo',
      valor: periodo,
      onChange: (v) => { setPeriodo(v); setPagina(1) },
      opciones: [
        { valor: '', texto: 'Todo el historial' },
        { valor: '7', texto: 'Últimos 7 días' },
        { valor: '30', texto: 'Últimos 30 días' },
      ],
    },
  ]

  return (
    <>
      <Encabezado icono="bitacora" titulo="Bitácora" />

      <Fondo_tabla>
        <p className={styles.aviso}>
          Registro de solo lectura: los eventos no se pueden editar ni eliminar desde el sistema.
        </p>
        <BarraFiltros
          placeholder="Buscar por acción o módulo..."
          valor={busqueda}
          onBuscar={(t) => { setBusqueda(t); setPagina(1) }}
          filtros={filtros}
        />
        {error && <p role="alert">{error}</p>}
        <TablaDatos
          columnas={columnas}
          items={eventos}
          cargando={cargando}
          vacio="No hay eventos con esos filtros"
        />
        {!cargando && (
          <Paginacion
            pagina={pagina}
            porPagina={POR_PAGINA}
            total={total}
            onCambiar={setPagina}
            etiqueta="eventos"
          />
        )}
      </Fondo_tabla>
    </>
  )
}