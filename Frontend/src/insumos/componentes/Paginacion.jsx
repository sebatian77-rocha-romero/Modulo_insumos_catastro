import styles from './Paginacion.module.css'

// Devuelve algo como [1, '...', 4, 5, 6, '...', 20]
function rangoPaginas(actual, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)

  const paginas = [1]
  const inicio = Math.max(2, actual - 1)
  const fin = Math.min(total - 1, actual + 1)

  if (inicio > 2) paginas.push('...')
  for (let p = inicio; p <= fin; p++) paginas.push(p)
  if (fin < total - 1) paginas.push('...')
  paginas.push(total)

  return paginas
}

// Uso:
export function Paginacion({ pagina, porPagina = 5, total, onCambiar, etiqueta = 'registros' }) {
  if (!total) return null

  const totalPaginas = Math.max(1, Math.ceil(total / porPagina))
  const desde = (pagina - 1) * porPagina + 1
  const hasta = Math.min(pagina * porPagina, total)

  return (
    <div className={styles.contenedor}>
      <span>Mostrando {desde} – {hasta} de {total} {etiqueta}</span>

      <nav className={styles.paginas} aria-label="Paginación">
        <button
          type="button"
          className={styles.boton}
          aria-label="Página anterior"
          disabled={pagina <= 1}
          onClick={() => onCambiar(pagina - 1)}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 6l-6 6 6 6" />
          </svg>
        </button>

        {rangoPaginas(pagina, totalPaginas).map((p, i) =>
          p === '...' ? (
            <span key={`puntos-${i}`} className={styles.puntos} aria-hidden="true">…</span>
          ) : (
            <button
              key={p}
              type="button"
              className={`${styles.boton} ${p === pagina ? styles.activo : ''}`}
              aria-current={p === pagina ? 'page' : undefined}
              onClick={() => onCambiar(p)}
            >
              {p}
            </button>
          )
        )}

        <button
          type="button"
          className={styles.boton}
          aria-label="Página siguiente"
          disabled={pagina >= totalPaginas}
          onClick={() => onCambiar(pagina + 1)}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M9 6l6 6-6 6" />
          </svg>
        </button>
      </nav>
    </div>
  )
}