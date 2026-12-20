import styles from './Tabla.module.css'
import Cargando from './Cargando'

// Tabla reutilizable: sirve para Entradas, Usuarios, Inventario, Bitácora...
// Usa las mismas clases de tu Tabla.module.css, no necesita CSS nuevo.
//
// const columnas = [
//   { titulo: 'Folio',  campo: 'folio' },
//   { titulo: 'Activo', render: (fila) => (fila.activo ? 'Sí' : 'No') },
// ]
// <TablaDatos columnas={columnas} items={entradas} cargando={cargando} vacio="No hay entradas" />
export function TablaDatos({ columnas = [], items = [], cargando = false, vacio = 'No hay registros', claveCampo = 'id', className = '' }) {
  if (cargando) return <Cargando />
  if (!items || items.length === 0) return <p className={styles.mensaje}>{vacio}</p>

  return (
    <div className={`${styles.tabla} ${className}`}>
      <table className={styles.table_c}>
        <thead className={styles.cabecera}>
          <tr className={styles.fila_cabecera}>
            {columnas.map((col) => (
              <th key={col.titulo} className={styles.celda_cabecera}>{col.titulo}</th>
            ))}
          </tr>
        </thead>
        <tbody className={styles.cuerpo}>
          {items.map((fila) => (
            <tr key={fila[claveCampo]} className={styles.fila}>
              {columnas.map((col) => (
                <td key={col.titulo} className={styles.celda}>
                  {col.render ? col.render(fila) : fila[col.campo]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function BarraBusqueda ({ valor , onChange }) {
  return (
    <div className={styles.barra_busqueda}>
      <input 
        className={styles.input_busqueda} 
        type="text" 
        placeholder="Buscar insumo..." 
        value={valor} 
        onChange={(evento) => onChange?.(evento.target.value)} 
        
      />
    </div>
  )
}