import styles from './Cargando.module.css'

export default function Cargando() {
  return (
    <div className={styles.contenedor}>
      <div className={styles.loader}>
        <span className={styles.box1} />
        <span className={styles.box2} />
        <span className={styles.box3} />
      </div>
    </div>
  )
}