const TODOS = ['administrador', 'administrativo', 'supervisor', 'usuario']
const GESTION = ['administrador', 'administrativo']

export const ACCESO = {
  inicio: TODOS,
  insumos: TODOS,
  inventario: TODOS,
  reportes: TODOS,
  bitacora: TODOS,
  solicitudes: ['administrador', 'administrativo', 'supervisor', 'jefe'],
  entradas: GESTION,
  salidas: GESTION,
  autorizaciones: GESTION,
  catalogo: GESTION,
  conteo: GESTION,
  usuarios: ['administrador'],
}

export const puedeVer = (rol, pantalla) => ACCESO[pantalla]?.includes(rol) ?? false