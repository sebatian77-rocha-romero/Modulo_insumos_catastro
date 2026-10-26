import styles from '../ModuloInsumos.module.css'
import Card from '../componentes/Cards'
import Icono from '../componentes/Icono'
import { SectionContainer_h, SectionHeader, SectionContent, SectionHeader_2  } from '../componentes/Sections'

export default function Insumos() {
  return (
    <>
      <div className={styles.topBar}>
        <button type="button" className={styles.botonIcono} aria-label="Notificaciones">
          <Icono nombre="notificacion" size={19} />
        </button>
        <div className={styles.usuario}>
          <span className={styles.avatar}><Icono nombre="usuario" size={17} /></span>
          <span>Usuario</span>
        </div>
      </div>
        <SectionHeader_2 className={styles.encabezado}>
            <Icono nombre="insumos" size={60} className={styles.iconoEncabezado} />          
            <h1 className={styles.titulo}>Módulo de Insumos</h1>
        </SectionHeader_2>
    </>
  )
}