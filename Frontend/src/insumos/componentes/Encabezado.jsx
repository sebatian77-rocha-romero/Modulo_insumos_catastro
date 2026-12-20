import layoutStyles from '../ModuloInsumos.module.css'
import { SectionHeader_2 } from './Sections'
import Icono from './Icono'
import { TemaSwitch } from './Elementos'
import MenuUsuario from './MenuUsuario'

export default function Encabezado({ titulo, icono }) {
  return (
    <>
      <div className={layoutStyles.topBar}>
        <TemaSwitch />
        <MenuUsuario />
      </div>
      <SectionHeader_2 className={layoutStyles.encabezado}>
        <Icono nombre={icono} size={60} className={layoutStyles.iconoEncabezado} />
        <h1 className={layoutStyles.titulo}>{titulo}</h1>
      </SectionHeader_2>
    </>
  )
}