import styles from './etiquetas.module.css'

export default function Etiqueta({tono = 'info', children}) {
    return  <span className={`${styles.etiqueta} ${styles[tono]}`}>{children}</span> 
}