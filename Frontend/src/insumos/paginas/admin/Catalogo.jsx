import styles from "../../componentes/Elementos.module.css";
import Encabezado from '../../componentes/Encabezado'
import { Btn_agregar, Btn_secundario, BarraFiltros, Estado, AccionesFila} from '../../componentes/Elementos'
import { api, cargarTodos } from '../../../api'
import { useState, useEffect } from "react";
import FormularioInsumo from './Formularioinsumo'
import FormularioCategoria from "./Formulariocategoria";
import modalStyles from '../../componentes/Sections.module.css'


const acciones = [
  { icono: 'editar', etiqueta: 'Editar insumo' },
  { icono: 'eliminar', etiqueta: 'Desactivar insumo', peligro: true },
]

export default function Catalogo() {
  const lista = (d) => (Array.isArray(d) ? d : d?.items ?? [])

  const [categorias, setCategorias] = useState([])
  const [unidades, setUnidades] = useState([])
  const [insumos, setInsumos] = useState([])
  const [seleccion, setSeleccion] = useState(null)   // null = "Todas"
  const [busqueda, setBusqueda] = useState('')
  const [cargando, setCargando] = useState(true)
  const [formCategoria, setFormCategoria] = useState(false)
  const [error, setError] = useState('')
  const [formulario, setFormulario] = useState(null)
  const [confirmacionDesactivacion, setConfirmacionDesactivacion] = useState(null)
  const [desactivando, setDesactivando] = useState(false)
  const [errorConfirmacion, setErrorConfirmacion] = useState('')

  const abrirNuevo = () => setFormulario({})
  const abrirEditar = (insumo) => setFormulario(insumo)

  function pedirDesactivacion(tipo, item) {
    setErrorConfirmacion('')
    setConfirmacionDesactivacion({ tipo, item })
  }

  async function confirmarDesactivacion() {
    const confirmacion = confirmacionDesactivacion
    if (!confirmacion) return

    setErrorConfirmacion('')
    setDesactivando(true)
    try {
      if (confirmacion.tipo === 'categoria') {
        await api(`/categorias/${confirmacion.item.id_categoria}`, { method: 'DELETE' })
        if (seleccion === confirmacion.item.id_categoria) setSeleccion(null)
      } else {
        await api(`/insumos/${confirmacion.item.id}`, { method: 'DELETE' })
      }
      setConfirmacionDesactivacion(null)
      await cargar()
    } catch (err) {
      setErrorConfirmacion(err.message)
    } finally {
      setDesactivando(false)
    }
  }

  async function cargar() {
    try {
      const [cats, unis, ins] = await Promise.all([
        api('/categorias'),
        api('/unidades'),
        cargarTodos('/insumos'),
      ])
      setCategorias(lista(cats))
      setUnidades(lista(unis))
      setInsumos(lista(ins))
    } catch (err) {
      setError(err.message)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    cargar()
  }, [])

  const nombreCategoria = Object.fromEntries(categorias.map((c) => [c.id_categoria, c.nom_categoria]))
  const nombreUnidad = Object.fromEntries(unidades.map((u) => [u.id_unidad, u.nombre]))

  // menú de la izquierda
  const menu = [
    { id: null, nombre: 'Todas', total: insumos.length },
    ...categorias.filter((c) => c.activo).map((categoria) => ({
      id: categoria.id_categoria,
      nombre: categoria.nom_categoria,
      total: insumos.filter((i) => i.id_categoria === categoria.id_categoria).length,
      original: categoria,
    })),
  ]

  // tarjetas de la derecha
  const termino = busqueda.trim().toLowerCase()
  const tarjetas = insumos
    .filter((i) => seleccion === null || i.id_categoria === seleccion)
    .filter((i) => `${i.nombre} ${i.codigo ?? ''}`.toLowerCase().includes(termino))
    .map((i) => ({
      id: i.id_insumo,
      codigo: i.codigo || '—',
      nombre: i.nombre,
      categoria: nombreCategoria[i.id_categoria] ?? '—',
      unidad: nombreUnidad[i.id_unidad] ?? '—',
      original: i,
    }))

  return (
    <>
      {formulario && (
        <FormularioInsumo
          inicial={formulario}
          categorias={categorias}
          unidades={unidades}
          onGuardado={() => { setFormulario(null); cargar() }}
          onCancelar={() => setFormulario(null)}
        />
      )}
      {formCategoria && (
        <FormularioCategoria
          onGuardado={() => { setFormCategoria(false); cargar() }}
          onCancelar={() => setFormCategoria(false)}
        />
      )}
      {confirmacionDesactivacion && (
        <div
          className={modalStyles.fondo}
          onClick={() => !desactivando && setConfirmacionDesactivacion(null)}
        >
          <div
            className={modalStyles.caja}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="desactivar-titulo"
            aria-describedby="desactivar-mensaje"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="desactivar-titulo" className={modalStyles.confirmacionTitulo_B}>
              Desactivar {confirmacionDesactivacion.tipo === 'categoria' ? 'categoría' : 'insumo'}
            </h2>
            <p id="desactivar-mensaje" className={modalStyles.confirmacionMensaje}>
              {confirmacionDesactivacion.tipo === 'categoria'
                ? `¿Desactivar la categoría "${confirmacionDesactivacion.item.nom_categoria}"? No estará disponible para nuevos insumos.`
                : `¿Desactivar "${confirmacionDesactivacion.item.nombre}"? Dejará de estar disponible, pero se conserva su historial.`}
            </p>
            {errorConfirmacion && <p className={styles.errorDetalle} role="alert">{errorConfirmacion}</p>}
            <div className={modalStyles.confirmacionAcciones}>
              <Btn_secundario
                tipo="secundario"
                disabled={desactivando}
                onClick={() => setConfirmacionDesactivacion(null)}
              >
                Cancelar
              </Btn_secundario>
              <Btn_secundario tipo="rechazar" disabled={desactivando} onClick={confirmarDesactivacion}>
                {desactivando ? 'Desactivando...' : 'Desactivar'}
              </Btn_secundario>
            </div>
          </div>
        </div>
      )}
      <Encabezado icono="catalogo" titulo="Catalogo" />
      <div className={styles.fila}>
        <section className={`${styles.panel} ${styles.lateral}`}>
          <h2 className={styles.tituloPanel}>Categorías</h2>
          <div className={styles.categorias}>
            {menu.map((c) => (
              <div key={c.id ?? 'todas'} className={styles.categoriaFila}>
                <Btn_agregar type="button" className={`${styles.categoria} ${seleccion === c.id ? styles.categoriaActiva : ''}`} onClick={() => setSeleccion(c.id)}>
                  <span>{c.nombre}</span>
                  <span>{c.total}</span>
                </Btn_agregar>
                {c.id !== null && (
                  <Btn_secundario tipo="rechazar" onClick={() => pedirDesactivacion('categoria', c.original)}>
                    Desactivar
                  </Btn_secundario>
                )}
              </div>
            ))}
          </div>
          <Btn_agregar tipo="secundario" onClick={() => setFormCategoria(true)}>+ Nueva categoría</Btn_agregar>
        </section>

        <section className={`${styles.panel} ${styles.principal}`}>
          <BarraFiltros placeholder="Buscar insumo por nombre o código..." valor={busqueda} onBuscar={setBusqueda}>
            {error && <p role="alert">{error}</p>}
            <Btn_agregar onClick ={() => setFormulario({})}>+ Nuevo insumo</Btn_agregar>
          </BarraFiltros>

          <div className={styles.cuadricula}>
            {tarjetas.map((i) => (
              <div key={i.id} className={styles.tarjeta}>
                <div className={styles.cabeceraTarjeta}>
                  <span className={styles.textoSuave}>{i.codigo}</span>
                  <Estado tipo="info">{i.categoria}</Estado>
                </div>
                <strong>{i.nombre}</strong>
                <span className={styles.textoSuave}>Unidad: {i.unidad}</span>
                <AccionesFila 
                  acciones={[
                    { icono: 'editar', etiqueta: 'Editar insumo', onClick: () => setFormulario(i.original) },
                    { icono: 'eliminar', etiqueta: 'Desactivar insumo', peligro: true, onClick: () => pedirDesactivacion('insumo', i) },
                  ]}
                />
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  )
}