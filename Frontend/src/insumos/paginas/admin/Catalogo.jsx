import styles from "../../componentes/Elementos.module.css";
import Encabezado from '../../componentes/Encabezado'
import { Btn_agregar, BarraFiltros, Estado, AccionesFila} from '../../componentes/Elementos'
import { api } from "../../../api";
import { useState, useEffect } from "react";
import FormularioInsumo from './Formularioinsumo'
import FormularioCategoria from "./Formulariocategoria";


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

  const abrirNuevo = () => setFormulario({})
  const abrirEditar = (insumo) => setFormulario(insumo)

  async function desactivar(insumo) {
    if (!window.confirm(`¿Desactivar "${insumo.nombre}"? Dejará de estar disponible, pero se conserva su historial.`)) return
    setError('')
    try {
      await api(`/insumos/${insumo.id}`, { method: 'DELETE' })
      await cargar()
    } catch (err) {
      setError(err.message)
    }
  }

  async function cargar() {
    try {
      const [cats, unis, ins] = await Promise.all([
        api('/categorias'),
        api('/unidades'),
        api('/insumos?por_pagina=100'),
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
    ...categorias.map((c) => ({
      id: c.id_categoria,
      nombre: c.nom_categoria,
      total: insumos.filter((i) => i.id_categoria === c.id_categoria).length,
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
      <Encabezado icono="catalogo" titulo="Catalogo" />
      <div className={styles.fila}>
        <section className={`${styles.panel} ${styles.lateral}`}>
          <h2 className={styles.tituloPanel}>Categorías</h2>
          <div className={styles.categorias}>
            {menu.map((c) => (
              <Btn_agregar key={c.id ?? 'todas'} type="button" className={`${styles.categoria} ${seleccion === c.id ? styles.categoriaActiva : ''}`} onClick={() => setSeleccion(c.id)}>
                <span>{c.nombre}</span>
                <span>{c.total}</span>
              </Btn_agregar>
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
                    { icono: 'eliminar', etiqueta: 'Desactivar insumo', peligro: true, onClick: () => desactivar(i) },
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