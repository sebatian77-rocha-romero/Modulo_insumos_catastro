import styles from './Sections.module.css'

export function SectionContainer_h({ children, className = '' }) {
    return (
        <section className={`${styles.section_container_h} ${className}`}>
            {children}
        </section>
    )
}

export function SectionHeader({ children, className = '' }) {
    return (
        <div className={`${styles.sectionHeader} ${className}`}>
            {children}
        </div>
    )
}

export function SectionContent({ children, className = '' }) {
    return (
        <div className={`${styles.sectionContent} ${className}`}>
            {children}
        </div>
    )
}

export function SectionHeader_2({ children, className = '' }) {
    return (
        <div className={`${styles.sectionHeader_2} ${className}`}>
            {children}
        </div>
    )
}

export function Section_list({
  items = [],
  render,
  keyField = 'id',
  cargando = false,
  vacio = 'No hay registros',
  className,
}) {
  if (cargando) {
    return <p className={styles.mensaje}>Cargando...</p>
  }

  if (items.length === 0) {
    return <p className={styles.mensaje}>{vacio}</p>
  }

  return (
    <div className={`${styles.section_list} ${className || ''}`}>
      {items.map((item) => (
        <div key={item[keyField]}>{render(item)}</div>
      ))}
    </div>
  )
}


export function Fondo_tabla({ children }) {
  return (
    <div className={styles.fondo_tabla}>
      {children}
    </div>
  )
}

export function Agrupacion({ children }) {
    return (
        <div className={styles.agrupacion}>
            {children}
        </div>
    )
}

export function Barra({ children}) {
  return (
    <div className={styles.barra}>
      {children}
    </div>
  )
}