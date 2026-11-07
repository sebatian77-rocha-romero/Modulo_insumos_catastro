import styles from './Card.module.css'

export function Card({children, color}) {
  return (
    <div className={`${styles.card} ${styles[color]}`}>
      <div className={styles.content}>
        <span>{children}</span>
      </div>
    </div>
  )
}

export function Tarjeta_lista({ children, rep }) {
  const repeticiones =  Array.from({ length: rep });
  return (
      <div className={styles.tarjeta}>
        <span>{children}</span>
      </div>
  )
}

