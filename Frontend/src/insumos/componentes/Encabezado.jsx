import styles from './Encabezado.module.css'

export default function Encabezado({ titulo, subtitulo }) {
  return (
    <header className={styles.encabezado}>
      <h1 className={styles.titulo}>{titulo}</h1>
      <p className={styles.subtitulo}>{subtitulo}</p>
    </header>
  )
}