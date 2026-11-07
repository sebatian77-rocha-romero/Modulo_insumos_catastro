import layoutStyles from '../ModuloInsumos.module.css'
import { SectionHeader_2 } from './Sections'
import Icono from './Icono'

export default function Encabezado({ titulo, icono }) {
  return (
    <>
      <div className={layoutStyles.topBar}>
        <button type="button" className={layoutStyles.botonIcono} aria-label="Notificaciones">
          <Icono nombre="notificacion" size={19} />
        </button>
        <div className={layoutStyles.usuario}>
          <span className={layoutStyles.avatar}><Icono nombre="usuario" size={17} /></span>
          <span>Usuario</span>
        </div>
      </div>
      <SectionHeader_2 className={layoutStyles.encabezado}>
        <Icono nombre={icono} size={60} className={layoutStyles.iconoEncabezado} />
        <h1 className={layoutStyles.titulo}>{titulo}</h1>
      </SectionHeader_2>
    </>
  )
}