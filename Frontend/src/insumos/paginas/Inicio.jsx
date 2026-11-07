import styles from '../ModuloInsumos.module.css'
import { Card } from '../componentes/Cards'
import Icono from '../componentes/Icono'
import { SectionContainer_h, SectionHeader, SectionContent } from '../componentes/Sections'

export default function Inicio() {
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

      <SectionHeader className={styles.encabezado_sin_icono}>
        <h1 className={styles.titulo}>Módulo de Insumos</h1>
        <p className={styles.subtitulo}>Resumen general de insumos, stock y movimientos</p>
      </SectionHeader>

      <SectionContainer_h className={styles.tarjetas}>
        <Card color="azul">total de insumos</Card>
        <Card color="verde" />
        <Card color="naranja" />
        <Card color="rojo" />
      </SectionContainer_h>

      <SectionContainer_h className={styles.paneles}>
        <SectionContent className={styles.panel}>
          <h2 className={styles.tituloPanel}>Stock por categoría</h2>
          <p>Resumen de insumos agrupados por categoría.</p>
        </SectionContent>
        <SectionContent className={styles.panel}>
          <h2 className={styles.tituloPanel}>Insumos con stock bajo</h2>
          <p>Insumos que están cerca de su mínimo.</p>
        </SectionContent>
        <SectionContent className={styles.panel}>
          <h2 className={styles.tituloPanel}>Últimos movimientos</h2>
          <p>Consulta las entradas y salidas recientes.</p>
        </SectionContent>
      </SectionContainer_h>
    </>
  )
}