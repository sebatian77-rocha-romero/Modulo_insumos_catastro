# Diccionario de datos – SICIC Módulo de Insumos

Base de datos PostgreSQL `mod_insumos` · 17 tablas · Actualizado: diciembre 2026

Elaboró: Jesús Sebastián Rocha Romero · Catastro Durango

> Nota: además de estas 17 tablas, Alembic crea la tabla técnica `alembic_version` (control de migraciones), por eso la base tiene 18 tablas en total.

## 1. Organización general

Las tablas se agrupan por función:

- **Catálogos:** `categorias`, `unidades_medida`, `insumos`, `proveedores`, `departamentos`.
- **Seguridad y personas:** `roles`, `usuarios`.
- **Entradas (compras):** `comprobantes`, `entradas`, `detalle_entrada`, `archivos`.
- **Salidas (solicitudes y vales):** `solicitudes`, `detalle_solicitud`.
- **Inventario físico:** `inventario_fisico`, `detalle_inventario_fisico`.
- **Kárdex y auditoría:** `movimientos`, `bitacora`.

Relaciones principales: un comprobante pertenece a un proveedor y tiene una entrada con sus partidas (`detalle_entrada`); una solicitud tiene partidas (`detalle_solicitud`); todo cambio de existencia se registra en `movimientos`, que apunta a la entrada, la solicitud o el conteo que lo originó.

Convenciones: las llaves primarias son enteros autoincrementales (secuencia). Las fechas con zona horaria usan `now()` por defecto. Los campos `activo` **no** tienen valor por defecto en la base: lo establece la aplicación (verdadero al crear), por lo que un INSERT manual debe indicarlo.

## 2. Catálogos

### 2.1 categorias

Clasificación de los insumos (papelería, tóner, limpieza, etc.).

| Columna | Tipo | Nulo | Llave | Descripción |
| --- | --- | --- | --- | --- |
| id_categoria | integer | No | PK | Identificador de la categoría. |
| nom_categoria | varchar(100) | No | UNIQUE | Nombre de la categoría. |
| descripcion | varchar(255) | Sí |  | Descripción opcional. |
| cuenta_contable | varchar(50) | Sí |  | Cuenta contable asociada, para reportes contables. |
| activo | boolean | No |  | Indica si la categoría está vigente (baja lógica). |

### 2.2 unidades_medida

Unidades en que se cuantifican los insumos.

| Columna | Tipo | Nulo | Llave | Descripción |
| --- | --- | --- | --- | --- |
| id_unidad | integer | No | PK | Identificador de la unidad. |
| nombre | varchar(100) | No | UNIQUE | Nombre (Pieza, Caja, Paquete…). |
| abreviatura | varchar(50) | Sí |  | Abreviatura (pza, cja…). |
| clave_sat | varchar(20) | Sí |  | Clave de unidad del catálogo del SAT (ej. H87, XBX), útil al relacionar con CFDI. |
| activo | boolean | No |  | Indica si está vigente. |

### 2.3 insumos

Catálogo de artículos del almacén y su existencia actual.

| Columna | Tipo | Nulo | Llave | Descripción |
| --- | --- | --- | --- | --- |
| id_insumo | integer | No | PK | Identificador del insumo. |
| id_categoria | integer | No | FK → categorias | Categoría a la que pertenece. |
| id_unidad | integer | No | FK → unidades_medida | Unidad de medida. |
| nombre | varchar(100) | No | UNIQUE | Nombre del insumo. |
| codigo | varchar(50) | Sí | UNIQUE | Código interno (ej. INS-101). |
| descripcion | varchar(255) | Sí |  | Descripción o presentación. |
| stock_maximo | integer | Sí |  | Cantidad máxima recomendada en almacén. |
| stock_minimo | integer | No |  | Cantidad mínima; por debajo se marca “stock bajo”. |
| existencia_actual | integer | No |  | Cantidad disponible. Solo cambia al validar una entrada, entregar una solicitud o cerrar un conteo físico. |
| ubicacion_actual | varchar(100) | Sí |  | Lugar físico (estante, bodega). |
| activo | boolean | No |  | Indica si el insumo está vigente. |

### 2.4 proveedores

| Columna | Tipo | Nulo | Llave | Descripción |
| --- | --- | --- | --- | --- |
| id_proveedor | integer | No | PK | Identificador del proveedor. |
| rfc | varchar(13) | No | UNIQUE | RFC del proveedor (no se permiten duplicados). |
| razon_social | varchar(200) | No |  | Razón social. |
| nombre_comercial | varchar(200) | Sí |  | Nombre comercial. |
| telefono | varchar(20) | Sí |  | Teléfono de contacto. |
| correo | varchar(150) | Sí |  | Correo de contacto. |
| fecha_creacion | timestamptz | No |  | Fecha de alta (por defecto `now()`). |
| activo | boolean | No |  | Indica si está vigente. |

### 2.5 departamentos

| Columna | Tipo | Nulo | Llave | Descripción |
| --- | --- | --- | --- | --- |
| id_departamento | integer | No | PK | Identificador del departamento. |
| nombre | varchar(100) | No | UNIQUE | Nombre del departamento o área. |
| activo | boolean | No |  | Indica si está vigente. |

## 3. Seguridad y personas

### 3.1 roles

Perfiles de acceso: administrador, administrativo, supervisor y usuario (ids 1 a 4).

| Columna | Tipo | Nulo | Llave | Descripción |
| --- | --- | --- | --- | --- |
| id_rol | integer | No | PK | Identificador del rol. |
| nombre | varchar | No |  | Nombre del rol (administrador, administrativo, supervisor, usuario). |
| descripcion | varchar | Sí |  | Descripción de los permisos del rol. |
| activo | boolean | No |  | Indica si el rol está vigente. |

> **Por verificar:** la longitud exacta de `nombre` y `descripcion`, y si admiten nulo, se confirma en DBeaver → `roles` → pestaña *Columnas*.

### 3.2 usuarios

| Columna | Tipo | Nulo | Llave | Descripción |
| --- | --- | --- | --- | --- |
| id_usuario | integer | No | PK | Identificador del usuario. |
| id_rol | integer | No | FK → roles | Rol asignado. |
| id_departamento | integer | Sí | FK → departamentos | Departamento al que pertenece. |
| nombre | varchar(100) | No |  | Nombre(s). |
| p_apellido | varchar(100) | No |  | Primer apellido. |
| s_apellido | varchar(100) | Sí |  | Segundo apellido. |
| correo | varchar(100) | No | UNIQUE | Correo; se usa como usuario de inicio de sesión. |
| contrasena | varchar(255) | No |  | Contraseña almacenada como hash (nunca en texto plano). |
| fecha_creacion | timestamptz | No |  | Fecha de alta (por defecto `now()`). |
| activo | boolean | No |  | Si es falso, el usuario no puede iniciar sesión. |

## 4. Entradas (compras)

### 4.1 comprobantes

Factura o documento que respalda una compra.

| Columna | Tipo | Nulo | Llave | Descripción |
| --- | --- | --- | --- | --- |
| id_comprobante | integer | No | PK | Identificador del comprobante. |
| tipo_comprobante | varchar(100) | No |  | Tipo de documento (factura, nota, etc.). |
| id_proveedor | integer | No | FK → proveedores | Proveedor que lo emite. |
| id_usuario_registro | integer | No | FK → usuarios | Usuario que lo registró. |
| uuid_cfdi | varchar(36) | Sí | UNIQUE | Folio fiscal (UUID) del CFDI; evita registrar dos veces la misma factura. |
| folio | varchar(50) | Sí |  | Folio o número del documento. |
| fecha_emision | date | No |  | Fecha de emisión del documento. |
| fecha_registro | timestamptz | No |  | Fecha de captura en el sistema (`now()`). |
| monto_subtotal | numeric(12,2) | Sí |  | Subtotal antes de impuestos. |
| monto_impuesto | numeric(12,2) | Sí |  | Impuestos (IVA). |
| monto_total | numeric(12,2) | No |  | Total del comprobante. |
| metodo_pago | varchar(50) | No |  | Método o forma de pago. |
| ubicacion_original_fisico | varchar(150) | Sí |  | Dónde se resguarda el original en papel. |
| notas | text | Sí |  | Observaciones. |

### 4.2 entradas

Recepción de mercancía ligada a un comprobante. Aumenta la existencia hasta que se **valida**.

| Columna | Tipo | Nulo | Llave | Descripción |
| --- | --- | --- | --- | --- |
| id_entrada | integer | No | PK | Identificador de la entrada. |
| id_comprobante | integer | No | FK → comprobantes | Comprobante que la respalda. |
| id_usuario_registro | integer | No | FK → usuarios | Quien capturó la entrada. |
| id_usuario_validacion | integer | Sí | FK → usuarios | Quien la validó. Solo quien no la registró, salvo el administrador. |
| fecha_entrega | date | No |  | Fecha en que se recibió la mercancía. |
| fecha_validacion | timestamptz | Sí |  | Fecha y hora de validación. |
| validacion | boolean | No |  | Verdadero cuando ya fue validada y afectó la existencia. |
| observaciones | text | Sí |  | Comentarios. |

### 4.3 detalle_entrada

Partidas (renglones) de cada entrada.

| Columna | Tipo | Nulo | Llave | Descripción |
| --- | --- | --- | --- | --- |
| id_detalle | integer | No | PK | Identificador de la partida. |
| id_entrada | integer | No | FK → entradas | Entrada a la que pertenece. |
| id_insumo | integer | No | FK → insumos | Insumo recibido. |
| cantidad | integer | No |  | Cantidad recibida. |
| costo_unitario | numeric(12,2) | No |  | Costo por unidad. |

### 4.4 archivos

Archivos adjuntos guardados en MinIO; la base solo guarda la referencia. Tipos permitidos por la aplicación: XML, PDF, Excel e imágenes (no se aceptan otros, p. ej. `.txt`); tamaño máximo 10 MB y no se aceptan archivos vacíos.

| Columna | Tipo | Nulo | Llave | Descripción |
| --- | --- | --- | --- | --- |
| id_archivo | integer | No | PK | Identificador del archivo. |
| id_comprobante | integer | Sí | FK → comprobantes, CHECK | Comprobante al que se adjunta. |
| id_solicitud | integer | Sí | FK → solicitudes, CHECK | Solicitud a la que se adjunta. |
| id_usuario_subio | integer | No | FK → usuarios | Usuario que lo subió. |
| tipo | varchar(30) | No |  | Clase de archivo (xml, pdf, excel, imagen…). |
| nombre_original | varchar(255) | No |  | Nombre con el que se subió. |
| ruta_minio | varchar(300) | No | UNIQUE | Ruta del objeto en MinIO. |
| tamano_bytes | bigint | No |  | Tamaño en bytes. |
| hash_sha256 | varchar(64) | No |  | Huella SHA-256 para verificar integridad. |
| fecha_subida | timestamptz | No |  | Fecha de carga (`now()`). |

## 5. Salidas (solicitudes y vales)

### 5.1 solicitudes

Peticiones de insumos. Estados: pendiente → autorizada → parcial / entregada, o rechazada.

| Columna | Tipo | Nulo | Llave | Descripción |
| --- | --- | --- | --- | --- |
| id_solicitud | integer | No | PK | Identificador de la solicitud. |
| id_usuario_solicitante | integer | No | FK → usuarios | Quien solicita. |
| id_departamento | integer | No | FK → departamentos | Departamento solicitante. |
| id_usuario_autoriza | integer | Sí | FK → usuarios | Quien autorizó o rechazó. |
| id_usuario_entrega | integer | Sí | FK → usuarios | Quien entregó los insumos. |
| folio_vale | varchar(30) | Sí | UNIQUE | Folio del vale de salida (formato VAL-AAAA-00000), asignado al entregar. |
| estado | varchar(20) | No |  | pendiente, autorizada, parcial, entregada o rechazada. |
| fecha_solicitud | timestamptz | No |  | Fecha de creación (`now()`). |
| fecha_autorizacion | timestamptz | Sí |  | Fecha de autorización o rechazo. |
| fecha_entrega | timestamptz | Sí |  | Fecha de la última entrega. |
| motivo_rechazo | varchar(255) | Sí |  | Razón, si fue rechazada. |
| observaciones | text | Sí |  | Comentarios. |

### 5.2 detalle_solicitud

| Columna | Tipo | Nulo | Llave | Descripción |
| --- | --- | --- | --- | --- |
| id_detalle | integer | No | PK | Identificador de la partida. |
| id_solicitud | integer | No | FK → solicitudes | Solicitud a la que pertenece. |
| id_insumo | integer | No | FK → insumos | Insumo pedido. |
| cantidad_solicitada | integer | No |  | Cantidad pedida. |
| cantidad_entregada | integer | No |  | Cantidad entregada hasta el momento (permite entregas parciales). |

## 6. Inventario físico

### 6.1 inventario_fisico

Encabezado de un conteo físico periódico. Solo puede haber uno abierto a la vez.

| Columna | Tipo | Nulo | Llave | Descripción |
| --- | --- | --- | --- | --- |
| id_inventario | integer | No | PK | Identificador del conteo. |
| id_usuario_responsable | integer | No | FK → usuarios | Responsable del conteo. |
| periodo | varchar(7) | No |  | Periodo en formato AAAA-MM. |
| fecha_inicio | timestamptz | No |  | Apertura (`now()`). |
| fecha_cierre | timestamptz | Sí |  | Cierre del conteo. |
| activo | boolean | No |  | Verdadero = conteo abierto; falso = cerrado. |
| observaciones | varchar(255) | Sí |  | Comentarios. |

### 6.2 detalle_inventario_fisico

| Columna | Tipo | Nulo | Llave | Descripción |
| --- | --- | --- | --- | --- |
| id_detalle | integer | No | PK | Identificador de la línea. |
| id_inventario | integer | No | FK → inventario_fisico | Conteo al que pertenece. |
| id_insumo | integer | No | FK → insumos | Insumo contado. |
| existencia_sistema | integer | No |  | Existencia según el sistema al abrir el conteo (instantánea). |
| existencia_contada | integer | Sí |  | Cantidad contada físicamente. |
| diferencia | integer | Sí |  | Contada menos sistema. |
| observaciones | varchar(255) | Sí |  | Motivo de la diferencia. |

## 7. Kárdex y auditoría

### 7.1 movimientos

Historial de todo cambio de existencia (kárdex).

| Columna | Tipo | Nulo | Llave | Descripción |
| --- | --- | --- | --- | --- |
| id_movimiento | integer | No | PK | Identificador del movimiento. |
| id_insumo | integer | No | FK → insumos | Insumo afectado. |
| tipo | varchar(20) | No |  | entrada, salida o ajuste. |
| cantidad | integer | No |  | Cantidad movida (valor absoluto). |
| existencia_anterior | integer | No |  | Existencia antes del movimiento. |
| existencia_nueva | integer | No |  | Existencia después del movimiento. |
| id_entrada | integer | Sí | FK → entradas, CHECK | Origen si es una entrada. |
| id_solicitud | integer | Sí | FK → solicitudes, CHECK | Origen si es una salida. |
| id_inventario | integer | Sí | FK → inventario_fisico, CHECK | Origen si es un ajuste por conteo. |
| id_usuario | integer | No | FK → usuarios | Usuario que ejecutó la operación. |
| fecha_hora | timestamptz | No |  | Fecha y hora (`now()`). |

### 7.2 bitacora

Registro de auditoría de acciones. Solo se agregan registros; no se editan ni se borran.

| Columna | Tipo | Nulo | Llave | Descripción |
| --- | --- | --- | --- | --- |
| id_bitacora | integer | No | PK | Identificador del registro. |
| id_usuario | integer | No | FK → usuarios | Quien realizó la acción. |
| accion | varchar(50) | No |  | Acción (crear, autorizar, entregar, cerrar_conteo…). |
| tabla_afectada | varchar(50) | No |  | Tabla sobre la que se actuó. |
| id_registro_afectado | integer | Sí |  | Identificador del registro afectado. |
| valor_anterior | jsonb | Sí |  | Datos antes del cambio. |
| valor_nuevo | jsonb | Sí |  | Datos después del cambio. |
| ip_origen | varchar(45) | No |  | Dirección IP de origen (admite IPv6). |
| fecha_hora | timestamptz | No |  | Fecha y hora (`now()`). |

## 8. Reglas que se aplican en la base de datos

- **movimientos:** restricción CHECK que exige que exactamente uno de `id_entrada`, `id_solicitud` o `id_inventario` tenga valor, de modo que cada movimiento tenga un único origen.
- **archivos:** restricción CHECK `ck_archivo_un_origen`: el archivo se liga a un comprobante **o** a una solicitud, nunca a ambos.
- **Unicidad:** `comprobantes.uuid_cfdi`, `proveedores.rfc`, `insumos.nombre` e `insumos.codigo`, `usuarios.correo`, `solicitudes.folio_vale` y `archivos.ruta_minio` no admiten duplicados.
- **Bajas lógicas:** los catálogos usan `activo` en lugar de borrar registros, para conservar el historial.

## 9. Reglas de negocio (aplicación)

- La existencia solo cambia al validar una entrada, entregar una solicitud o cerrar un conteo físico.
- Quien registra una entrada no puede validarla, salvo el administrador.
- Una solicitud pasa de pendiente a autorizada o rechazada, y de autorizada a parcial o entregada.
- Al cerrar un conteo se generan movimientos de tipo ajuste y la existencia queda igual a la contada.
- Las operaciones de validar una entrada y entregar una solicitud bloquean el registro (`SELECT … FOR UPDATE`) para evitar que dos usuarios las ejecuten a la vez.