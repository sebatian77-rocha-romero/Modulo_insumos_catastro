import { useEffect, useRef, useState } from 'react'
import { api, descargarArchivo } from '../../api'
import { Btn_agregar, Btn_secundario, Estado } from '../componentes/Elementos'
import { TablaDatos } from '../componentes/tabla_insumos'
import styles from '../componentes/Elementos.module.css'

const MAX_BYTES = 10 * 1024 * 1024
const EXTENSIONES = ['.xml', '.pdf', '.xlsx', '.png', '.jpg', '.jpeg']

const tamano = (b) =>
  b < 1024 * 1024 ? `${(b / 1024).toFixed(1)} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`

export default function Adjuntos({ idComprobante, puedeSubir }) {
  const [archivos, setArchivos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [subiendo, setSubiendo] = useState(false)
  const [error, setError] = useState('')
  const entrada = useRef(null)

  async function cargar() {
    try {
      setArchivos(await api(`/archivos?id_comprobante=${idComprobante}`))
    } catch (err) {
      setError(err.message)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => { cargar() }, [idComprobante])

  async function elegir(e) {
    const seleccion = [...e.target.files]
    e.target.value = ''   // permite volver a elegir el mismo archivo
    if (!seleccion.length) return
    setError('')

    for (const a of seleccion) {
      const ext = a.name.slice(a.name.lastIndexOf('.')).toLowerCase()
      if (!EXTENSIONES.includes(ext)) return setError(`Tipo no permitido: ${a.name}`)
      if (a.size > MAX_BYTES) return setError(`${a.name} supera los 10 MB`)
    }

    setSubiendo(true)
    const fallos = []
    for (const a of seleccion) {
      const datos = new FormData()
      datos.append('archivo', a)
      datos.append('id_comprobante', String(idComprobante))
      try {
        await api('/archivos', { method: 'POST', body: datos })
      } catch (err) {
        fallos.push(`${a.name}: ${err.message}`)
      }
    }
    setSubiendo(false)
    if (fallos.length) setError(fallos.join(' · '))
    await cargar()
  }

  async function bajar(archivo) {
    setError('')
    try {
      await descargarArchivo(archivo.id_archivo, archivo.nombre_original)
    } catch (err) {
      setError(err.message)
    }
  }

  const columnas = [
    { titulo: 'Archivo', campo: 'nombre_original' },
    { titulo: 'Tipo', render: (a) => <Estado tipo="neutro">{a.tipo}</Estado> },
    { titulo: 'Tamaño', render: (a) => tamano(a.tamano_bytes) },
    {
      titulo: 'Subido',
      render: (a) => new Date(a.fecha_subida).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' }),
    },
    {
      titulo: 'Acciones',
      render: (a) => <Btn_secundario tipo="secundario" onClick={() => bajar(a)}>Descargar</Btn_secundario>,
    },
  ]

  return (
    <div className={styles.seccionInsumos}>
      <div className={styles.cabeceraDetalle}>
        <div>
          <h2 className={styles.tituloPanel}>Archivos adjuntos</h2>
          <p className={styles.textoSuave}>XML, PDF, Excel o imágenes del comprobante (máximo 10 MB cada uno).</p>
        </div>
        {puedeSubir && (
          <>
            <Btn_agregar disabled={subiendo} onClick={() => entrada.current.click()}>
              {subiendo ? 'Subiendo...' : '+ Adjuntar archivo'}
            </Btn_agregar>
            <input
              ref={entrada}
              type="file"
              multiple
              hidden
              accept=".xml,.pdf,.xlsx,.png,.jpg,.jpeg"
              onChange={elegir}
            />
          </>
        )}
      </div>

      {error && <p role="alert" className={styles.errorDetalle}>{error}</p>}

      <TablaDatos
        columnas={columnas}
        items={archivos}
        cargando={cargando}
        claveCampo="id_archivo"
        vacio="Esta entrada no tiene archivos adjuntos."
      />
    </div>
  )
}