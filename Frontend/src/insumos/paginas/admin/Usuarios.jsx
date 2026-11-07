import { Btn_agregar, BarraFiltros, Estado, AccionesFila, tipoPorEstado } from "../../componentes/Elementos";
import { Fondo_tabla } from "../../componentes/Sections";
import { TablaDatos } from "../../componentes/tabla_insumos";
import { Paginacion } from "../../componentes/Paginacion";
import Encabezado from "../../componentes/Encabezado"


const usuarios = [
  { id: 1, nombre: 'Ana Martínez', correo: 'ana.martinez@correo.mx', rol: 'administrador', area: 'Sistemas', estado: 'activo', acceso: 'Hoy, 08:12' },
  { id: 2, nombre: 'Luis Ortega', correo: 'luis.ortega@correo.mx', rol: 'administrativo', area: 'Almacén general', estado: 'activo', acceso: 'Hoy, 07:58' },
  { id: 3, nombre: 'Carla Ruiz', correo: 'carla.ruiz@correo.mx', rol: 'supervisor', area: 'Recursos Humanos', estado: 'activo', acceso: 'Ayer, 16:40' },
  { id: 4, nombre: 'Jorge Salas', correo: 'jorge.salas@correo.mx', rol: 'supervisor', area: 'Contabilidad', estado: 'activo', acceso: '30 oct 2026' },
  { id: 5, nombre: 'Marta Núñez', correo: 'marta.nunez@correo.mx', rol: 'usuario', area: 'Intendencia', estado: 'inactivo', acceso: '12 sep 2026' },
]

const tipoPorRol = {
  administrador: 'info',
  administrativo: 'verde',
  supervisor: 'aviso',
  usuario: 'neutro',
}

const columnas = [
  { titulo: 'Nombre', campo: 'nombre' },
  { titulo: 'Correo', campo: 'correo' },
  { titulo: 'Rol', render: (f) => <Estado tipo={tipoPorRol[f.rol]}>{f.rol}</Estado> },
  { titulo: 'Departamento', campo: 'area' },
  { titulo: 'Estado', render: (f) => <Estado tipo={tipoPorEstado[f.estado]}>{f.estado}</Estado> },
  { titulo: 'Último acceso', campo: 'acceso' },
  {
    titulo: 'Acciones',
    render: () => (
      <AccionesFila
        acciones={[
          { icono: 'editar', etiqueta: 'Editar usuario' },
          { icono: 'eliminar', etiqueta: 'Eliminar usuario', peligro: true },
        ]}
      />
    ),
  },
]

const filtros = [
  {
    etiqueta: 'Filtrar por rol',
    opciones: [
      { valor: '', texto: 'Todos los roles' },
      { valor: 'administrador', texto: 'Administrador' },
      { valor: 'administrativo', texto: 'Administrativo' },
      { valor: 'supervisor', texto: 'Supervisor' },
      { valor: 'usuario', texto: 'Usuario' },
    ],
  },
]

export default function Usuarios() {
  return (
    <>
      <Encabezado icono="usuarios" titulo="Usuarios" />

      <Fondo_tabla>
        <BarraFiltros placeholder="Buscar por nombre o correo..." filtros={filtros}>
          <Btn_agregar>+ Nuevo usuario</Btn_agregar>
        </BarraFiltros>
        <TablaDatos columnas={columnas} items={usuarios} />
        <Paginacion pagina={1} porPagina={5} total={12} onCambiar={() => {}} etiqueta="usuarios" />
      </Fondo_tabla>
    </>
  )
}
