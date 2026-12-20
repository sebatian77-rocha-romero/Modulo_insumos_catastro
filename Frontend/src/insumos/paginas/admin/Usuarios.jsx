import { useEffect, useState } from 'react'
import Encabezado from '../../componentes/Encabezado'
import { Btn_agregar, Btn_secundario, BarraFiltros, Campo, Estado } from '../../componentes/Elementos'
import { Fondo_tabla } from '../../componentes/Sections'
import { TablaDatos } from '../../componentes/tabla_insumos'
import { api } from '../../../api'
import styles from '../../componentes/Sections.module.css'

//  ventana modal genérica 
function Modal({ titulo, onCerrar, children }) {
  return (
    <div className={styles.fondo} onClick={onCerrar}>
      <div className={styles.caja} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <h2>{titulo}</h2>
        {children}
      </div>
    </div>
  )
}

//  formulario de usuario (alta y edición) 
function FormUsuario({ inicial, roles, departamentos, onGuardado, onCancelar }) {
  const editando = Boolean(inicial?.id_usuario)
  const [form, setForm] = useState({
    nombre: inicial?.nombre ?? '',
    p_apellido: inicial?.p_apellido ?? '',
    s_apellido: inicial?.s_apellido ?? '',
    correo: inicial?.correo ?? '',
    contrasena: '',
    id_rol: inicial?.id_rol ?? '',
    id_departamento: inicial?.id_departamento ?? '',
  })
  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState(false)
  const cambiar = (campo) => (e) => setForm({ ...form, [campo]: e.target.value })

  async function guardar() {
    setError('')
    if (!form.nombre.trim() || !form.p_apellido.trim()) return setError('Nombre y primer apellido son obligatorios')
    if (!form.correo.trim()) return setError('El correo es obligatorio')
    if (!form.id_rol) return setError('Elige un rol')
    if (!editando && form.contrasena.length < 8) return setError('La contraseña debe tener al menos 8 caracteres')

    const cuerpo = {
      nombre: form.nombre.trim(),
      p_apellido: form.p_apellido.trim(),
      s_apellido: form.s_apellido.trim() || null,
      correo: form.correo.trim(),
      id_rol: Number(form.id_rol),
      id_departamento: form.id_departamento === '' ? null : Number(form.id_departamento),
    }
    if (!editando) cuerpo.contrasena = form.contrasena

    setGuardando(true)
    try {
      await api(editando ? `/usuarios/${inicial.id_usuario}` : '/usuarios', {
        method: editando ? 'PUT' : 'POST',
        body: JSON.stringify(cuerpo),
      })
      onGuardado()
    } catch (err) {
      setError(err.message)
    } finally {
      setGuardando(false)
    }
  }

  return (
    <Modal titulo={editando ? 'Editar usuario' : 'Nuevo usuario'} onCerrar={onCancelar}>
      <Campo etiqueta="Nombre" id="u-nombre" value={form.nombre} onChange={cambiar('nombre')} />
      <Campo etiqueta="Primer apellido" id="u-pa" value={form.p_apellido} onChange={cambiar('p_apellido')} />
      <Campo etiqueta="Segundo apellido (opcional)" id="u-sa" value={form.s_apellido} onChange={cambiar('s_apellido')} />
      <Campo etiqueta="Correo" id="u-correo" value={form.correo} onChange={cambiar('correo')} />
      {!editando && (
        <Campo etiqueta="Contraseña (mínimo 8 caracteres)" id="u-pass" tipo="password"
          value={form.contrasena} onChange={cambiar('contrasena')} />
      )}
      <Campo etiqueta="Rol" id="u-rol" tipo="select" value={form.id_rol} onChange={cambiar('id_rol')}
        opciones={[{ valor: '', texto: 'Elige un rol' },
          ...roles.map((r) => ({ valor: r.id_rol, texto: r.nombre }))]} />
      <Campo etiqueta="Departamento" id="u-dep" tipo="select" value={form.id_departamento}
        onChange={cambiar('id_departamento')}
        opciones={[{ valor: '', texto: 'Sin departamento' },
          ...departamentos.filter((d) => d.activo).map((d) => ({ valor: d.id_departamento, texto: d.nombre }))]} />

      {error && <p role="alert" style={{ color: '#ff6b6b', margin: 0 }}>{error}</p>}
      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
        <Btn_secundario tipo="secundario" onClick={onCancelar}>Cancelar</Btn_secundario>
        <Btn_agregar disabled={guardando} onClick={guardar}>{guardando ? 'Guardando...' : 'Guardar'}</Btn_agregar>
      </div>
    </Modal>
  )
}

//  cambiar contraseña 
function FormContrasena({ usuario, onGuardado, onCancelar }) {
  const [clave, setClave] = useState('')
  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState(false)

  async function guardar() {
    setError('')
    if (clave.length < 8) return setError('La contraseña debe tener al menos 8 caracteres')
    setGuardando(true)
    try {
      await api(`/usuarios/${usuario.id_usuario}/contrasena`, {
        method: 'POST', body: JSON.stringify({ contrasena: clave }),
      })
      onGuardado()
    } catch (err) {
      setError(err.message)
    } finally {
      setGuardando(false)
    }
  }

  return (
    <Modal titulo={`Nueva contraseña para ${usuario.nombre}`} onCerrar={onCancelar}>
      <Campo etiqueta="Nueva contraseña" id="c-pass" tipo="password" value={clave}
        onChange={(e) => setClave(e.target.value)} />
      {error && <p role="alert" style={{ color: '#ff6b6b', margin: 0 }}>{error}</p>}
      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
        <Btn_secundario tipo="secundario" onClick={onCancelar}>Cancelar</Btn_secundario>
        <Btn_agregar disabled={guardando} onClick={guardar}>{guardando ? 'Guardando...' : 'Cambiar'}</Btn_agregar>
      </div>
    </Modal>
  )
}

//  formulario de departamento 
function FormDepartamento({ inicial, onGuardado, onCancelar }) {
  const editando = Boolean(inicial?.id_departamento)
  const [nombre, setNombre] = useState(inicial?.nombre ?? '')
  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState(false)

  async function guardar() {
    setError('')
    if (nombre.trim().length < 2) return setError('El nombre es obligatorio')
    setGuardando(true)
    try {
      await api(editando ? `/departamentos/${inicial.id_departamento}` : '/departamentos', {
        method: editando ? 'PUT' : 'POST', body: JSON.stringify({ nombre: nombre.trim() }),
      })
      onGuardado()
    } catch (err) {
      setError(err.message)
    } finally {
      setGuardando(false)
    }
  }

  return (
    <Modal titulo={editando ? 'Editar departamento' : 'Nuevo departamento'} onCerrar={onCancelar}>
      <Campo etiqueta="Nombre" id="d-nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} />
      {error && <p role="alert" style={{ color: '#ff6b6b', margin: 0 }}>{error}</p>}
      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
        <Btn_secundario tipo="secundario" onClick={onCancelar}>Cancelar</Btn_secundario>
        <Btn_agregar disabled={guardando} onClick={guardar}>{guardando ? 'Guardando...' : 'Guardar'}</Btn_agregar>
      </div>
    </Modal>
  )
}

//  pantalla 
export default function Usuarios() {
  const [pestana, setPestana] = useState('usuarios')
  const [usuarios, setUsuarios] = useState([])
  const [roles, setRoles] = useState([])
  const [departamentos, setDepartamentos] = useState([])
  const [busqueda, setBusqueda] = useState('')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [modal, setModal] = useState(null)   // { tipo: 'usuario'|'contrasena'|'departamento', dato }

  async function cargar() {
    try {
      const [u, r, d] = await Promise.all([api('/usuarios'), api('/roles'), api('/departamentos')])
      setUsuarios(u)
      setRoles(r)
      setDepartamentos(d)
    } catch (err) {
      setError(err.message)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => { cargar() }, [])

  const cerrarYRecargar = () => { setModal(null); cargar() }

  async function cambiarActivo(u) {
    setError('')
    try {
      if (u.activo) {
        if (!window.confirm(`¿Desactivar a ${u.nombre}? Ya no podrá iniciar sesión.`)) return
        await api(`/usuarios/${u.id_usuario}`, { method: 'DELETE' })
      } else {
        await api(`/usuarios/${u.id_usuario}/activar`, { method: 'POST' })
      }
      cargar()
    } catch (err) {
      setError(err.message)
    }
  }

  async function desactivarDepartamento(d) {
    setError('')
    if (!window.confirm(`¿Desactivar el departamento ${d.nombre}?`)) return
    try {
      await api(`/departamentos/${d.id_departamento}`, { method: 'DELETE' })
      cargar()
    } catch (err) {
      setError(err.message)
    }
  }

  const termino = busqueda.trim().toLowerCase()

  const filasUsuarios = usuarios
    .filter((u) => [u.nombre, u.p_apellido, u.s_apellido, u.correo, u.rol, u.departamento]
      .join(' ').toLowerCase().includes(termino))
    .map((u) => ({ ...u, id: u.id_usuario, completo: [u.nombre, u.p_apellido, u.s_apellido].filter(Boolean).join(' ') }))

  const filasDeps = departamentos
    .filter((d) => d.nombre.toLowerCase().includes(termino))
    .map((d) => ({ ...d, id: d.id_departamento }))

  const columnasUsuarios = [
    { titulo: 'Nombre', campo: 'completo' },
    { titulo: 'Correo', campo: 'correo' },
    { titulo: 'Rol', campo: 'rol' },
    { titulo: 'Departamento', render: (u) => u.departamento || '—' },
    { titulo: 'Estado', render: (u) => <Estado tipo={u.activo ? 'exito' : 'aviso'}>{u.activo ? 'Activo' : 'Inactivo'}</Estado> },
    {
      titulo: 'Acciones',
      render: (u) => (
        <>
          <Btn_agregar tipo="secundario" onClick={() => setModal({ tipo: 'usuario', dato: u })}>Editar</Btn_agregar>
          <Btn_secundario onClick={() => setModal({ tipo: 'contrasena', dato: u })}>Contraseña</Btn_secundario>
          <Btn_secundario onClick={() => cambiarActivo(u)}>{u.activo ? 'Desactivar' : 'Activar'}</Btn_secundario>
        </>
      ),
    },
  ]

  const columnasDeps = [
    { titulo: 'Departamento', campo: 'nombre' },
    { titulo: 'Estado', render: (d) => <Estado tipo={d.activo ? 'exito' : 'aviso'}>{d.activo ? 'Activo' : 'Inactivo'}</Estado> },
    {
      titulo: 'Acciones',
      render: (d) => (
        <>
          <Btn_agregar tipo="secundario" onClick={() => setModal({ tipo: 'departamento', dato: d })}>Editar</Btn_agregar>
          {d.activo && <Btn_secundario onClick={() => desactivarDepartamento(d)}>Desactivar</Btn_secundario>}
        </>
      ),
    },
  ]

  const enUsuarios = pestana === 'usuarios'

  return (
    <>
      <Encabezado titulo="Usuarios" icono="usuarios" />
      <Fondo_tabla>
        <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
          <Btn_agregar tipo={enUsuarios ? 'primario' : 'secundario'} onClick={() => { setPestana('usuarios'); setBusqueda('') }}>
            Usuarios ({usuarios.length})
          </Btn_agregar>
          <Btn_agregar tipo={!enUsuarios ? 'primario' : 'secundario'} onClick={() => { setPestana('departamentos'); setBusqueda('') }}>
            Departamentos ({departamentos.length})
          </Btn_agregar>
        </div>

        <BarraFiltros
          placeholder={enUsuarios ? 'Buscar usuario' : 'Buscar departamento'}
          valor={busqueda}
          onBuscar={setBusqueda}
          filtros={[]}
        >
          {enUsuarios ? (
            <Btn_agregar onClick={() => setModal({ tipo: 'usuario', dato: null })}>+ Nuevo usuario</Btn_agregar>
          ) : (
            <Btn_agregar onClick={() => setModal({ tipo: 'departamento', dato: null })}>+ Nuevo departamento</Btn_agregar>
          )}
        </BarraFiltros>

        {error && <p role="alert">{error}</p>}

        <TablaDatos
          columnas={enUsuarios ? columnasUsuarios : columnasDeps}
          items={enUsuarios ? filasUsuarios : filasDeps}
          cargando={cargando}
          vacio={enUsuarios ? 'No hay usuarios' : 'No hay departamentos'}
        />
      </Fondo_tabla>

      {modal?.tipo === 'usuario' && (
        <FormUsuario inicial={modal.dato} roles={roles} departamentos={departamentos}
          onGuardado={cerrarYRecargar} onCancelar={() => setModal(null)} />
      )}
      {modal?.tipo === 'contrasena' && (
        <FormContrasena usuario={modal.dato} onGuardado={cerrarYRecargar} onCancelar={() => setModal(null)} />
      )}
      {modal?.tipo === 'departamento' && (
        <FormDepartamento inicial={modal.dato} onGuardado={cerrarYRecargar} onCancelar={() => setModal(null)} />
      )}
    </>
  )
}