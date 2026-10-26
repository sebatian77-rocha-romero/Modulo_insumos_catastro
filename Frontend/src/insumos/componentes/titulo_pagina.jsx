export default function titulo_pagina({ children }) {
  return (
    <div className={styles.titulo_pagina}>
      <h1>{children}</h1>
    </div>
  )
}