import styles from './Card.module.css'

export default function Card({children, color}) {
  return (
    <div className={`${styles.card} ${styles[color]}`}>
      <div className={styles.content}>
        <span>{children}</span>
      </div>
    </div>
  )
}