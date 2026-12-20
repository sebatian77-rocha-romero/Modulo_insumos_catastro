import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { api } from '../../api'
import { useAuth } from '../../auth/AuthContext'
import { Btn_agregar, Btn_secundario, Estado } from '../componentes/Elementos'
import { TablaDatos } from '../componentes/tabla_insumos'
import Encabezado from '../componentes/Encabezado'
import styles from '../componentes/Elementos.module.css'
import modalStyles from '../componentes/Sections.module.css'
import Adjuntos from './Adjuntos'

export default function DetalleEntrada() {
  const { id } = useParams()        // el :id de la URL
  const navigate = useNavigate()
  const [entrada, setEntrada] = useState(null)
  const [error, setError] = useState('')
  const { usuario } = useAuth()
  const puedeActuar = ['administrador', 'administrativo'].includes(usuario?.rol)
  const [errorAccion, setErrorAccion] = useState('')
  const [confirmacion, setConfirmacion] = useState(null)

  async function cargar() {
    try {
      setEntrada(await api(`/entradas/${id}`))
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => { cargar() }, [id])

  async function validar() {
    setErrorAccion('')
    try {
      await api(`/entradas/${id}/validar`, { method: 'POST' })
      await cargar()                  // se actualiza el estado en pantalla
    } catch (err) {
      setErrorAccion(err.message)
    }
  }

  async function cancelar() {
    setErrorAccion('')
    try {
      await api(`/entradas/${id}/cancelar`, { method: 'POST' })
      navigate('/entradas')           // ya no existe: vuelve a la lista
    } catch (err) {
      setErrorAccion(err.message)
    }
  }

  async function confirmarAccion() {
    const accion = confirmacion
    setConfirmacion(null)
    if (accion === 'validar') await validar()
    if (accion === 'cancelar') await cancelar()
  }

  if (error) return <p role="alert">{error}</p>
  if (!entrada) return <p>Cargando...</p>

  const columnas = [
    { titulo: 'Insumo', campo: 'nombre' },
    { titulo: 'Cantidad', campo: 'cantidad' },
    {
      titulo: 'Costo unitario',
      render: (linea) => Number(linea.costo_unitario).toLocaleString('es-MX', {
        style: 'currency',
        currency: 'MXN',
      }),
    },
    {
      titulo: 'Subtotal',
      render: (linea) => Number(linea.subtotal).toLocaleString('es-MX', {
        style: 'currency',
        currency: 'MXN',
      }),
    },
  ]
  const total = Number(entrada.monto_total).toLocaleString('es-MX', {
    style: 'currency',
    currency: 'MXN',
  })

  return (
    <>
      <Encabezado titulo={`Entrada #${entrada.id_entrada}`} icono="entradas" />
      <section className={styles.panel}>
        <div className={styles.cabeceraDetalle}>
          <div>
            <h2 className={styles.tituloPanel}>{entrada.proveedor}</h2>
            <p className={styles.textoSuave}>Proveedor de la recepción</p>
          </div>
          <Estado tipo={entrada.validacion ? 'exito' : 'aviso'}>
            {entrada.validacion ? 'Validada' : 'Pendiente'}
          </Estado>
        </div>

        <div className={styles.detalleEntradaGrid}>
          <div className={styles.datoEntrada}>
            <span>Comprobante</span>
            <strong>{entrada.folio || 'Sin folio'}</strong>
            <small>{entrada.tipo_comprobante}</small>
          </div>
          <div className={styles.datoEntrada}>
            <span>Fecha de emisión</span>
            <strong>{entrada.fecha_emision}</strong>
          </div>
          <div className={styles.datoEntrada}>
            <span>Fecha de entrega</span>
            <strong>{entrada.fecha_entrega}</strong>
          </div>
          <div className={styles.datoEntrada}>
            <span>Registró</span>
            <strong>{entrada.registro}</strong>
          </div>
        </div>

        {errorAccion && <p role="alert" className={styles.errorDetalle}>{errorAccion}</p>}

        <div className={styles.seccionInsumos}>
          <div className={styles.cabeceraDetalle}>
            <div>
              <h2 className={styles.tituloPanel}>Insumos recibidos</h2>
              <p className={styles.textoSuave}>
                {entrada.lineas.length} {entrada.lineas.length === 1 ? 'producto incluido' : 'productos incluidos'}
              </p>
            </div>
            <div className={styles.totalEntrada}>
              <span>Total de entrada</span>
              <strong>{total}</strong>
            </div>
          </div>

          <TablaDatos
            columnas={columnas}
            items={entrada.lineas.map((linea) => ({ ...linea, id: linea.id_insumo }))}
            claveCampo="id"
            vacio="Esta entrada no tiene insumos."
          />
        </div>
        <Adjuntos idComprobante={entrada.id_comprobante} puedeSubir={puedeActuar} />

        <div className={styles.botones}>
          <Btn_secundario tipo="secundario" onClick={() => navigate('/entradas')}>Volver</Btn_secundario>
          {!entrada.validacion && puedeActuar && (
            <>
              <Btn_agregar onClick={() => setConfirmacion('validar')}>Validar entrada</Btn_agregar>
              <Btn_secundario onClick={() => setConfirmacion('cancelar')}>Cancelar entrada</Btn_secundario>
            </>
          )}
        </div>
      </section>
      {confirmacion && (
        <div className={modalStyles.fondo} onClick={() => setConfirmacion(null)}>
          <div
            className={modalStyles.caja}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirmacion-titulo"
            aria-describedby="confirmacion-mensaje"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="confirmacion-titulo" className={modalStyles.confirmacionTitulo_A}>
              {confirmacion === 'validar' ? 'Validar entrada' : 'Cancelar entrada'}
            </h2>
            <p id="confirmacion-mensaje" className={modalStyles.confirmacionMensaje}>
              {confirmacion === 'validar'
                ? '¿Validar esta entrada? Esto suma las existencias al inventario.'
                : '¿Cancelar esta entrada pendiente? Se eliminará junto con su comprobante.'}
            </p>
            <div className={modalStyles.confirmacionAcciones}>
              <Btn_secundario tipo="secundario" onClick={() => setConfirmacion(null)}>
                Volver
              </Btn_secundario>
              {confirmacion === 'validar' ? (
                <Btn_agregar onClick={confirmarAccion}>Sí, validar</Btn_agregar>
              ) : (
                <Btn_secundario onClick={confirmarAccion}>Sí, cancelar entrada</Btn_secundario>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}