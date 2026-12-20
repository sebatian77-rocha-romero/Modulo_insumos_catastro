# SICIC — Módulo de Insumos

Sistema web para controlar los insumos y consumibles de la Dirección General de Catastro del Estado de Durango: catálogo, entradas con comprobantes, solicitudes y autorizaciones, salidas con vale, inventario con conteo físico, reportes y bitácora de auditoría.

**Tecnologías uasadas:** React + Vite (frontend) · FastAPI (backend) · PostgreSQL · MinIO (archivos adjuntos) · Docker Compose.

---

## 1. Requisitos

- Docker y Docker Compose v2 (Docker Desktop en Windows/macOS, o Docker Engine en Linux).
- 2 GB de RAM libres y unos 5 GB de disco.
- Acceso a internet solo para la primera construcción (descarga de imágenes y paquetes).

No hace falta instalar Python, Node ni PostgreSQL.

## 2. Configuración

1. Copia el archivo de ejemplo y edítalo:

   ```
   cp .env.example .env        # en PowerShell: Copy-Item .env.example .env
   ```

2. Rellena **todas** las variables:

   | Variable | Qué es |
   |---|---|
   | `DB_NAME` | Nombre de la base de datos (por ejemplo `mod_insumos`). |
   | `DB_USER` | Usuario de la base de datos. |
   | `DB_PASSWORD` | Contraseña de la base de datos. |
   | `SECRET_KEY` | Clave con la que se firman los inicios de sesión. Larga y aleatoria. |
   | `JWT_MINUTOS` | Minutos que dura una sesión (por ejemplo `480`). |
   | `MINIO_ROOT_USER` | Usuario del almacén de archivos (mínimo 3 caracteres). |
   | `MINIO_ROOT_PASSWORD` | Contraseña del almacén de archivos (**mínimo 8 caracteres**). |
   | `MINIO_BUCKET` | Nombre del bucket (por ejemplo `moduloinsumos`). |
   | `WEB_PORT` | Puerto en el que se publica el sistema (por ejemplo `8080`). |
   | `ADMIN_CORREO` | Correo del primer administrador. |
   | `ADMIN_PASSWORD` | Contraseña inicial de ese administrador. |

3. Recomendaciones para los valores:
   - Usa **solo letras y números** en contraseñas y claves. Símbolos como `@ # $ : /` pueden romper la conexión a la base.
   - Genera cada secreto con: `python -c "import secrets; print(secrets.token_hex(24))"`
   - **Nunca** subas el archivo `.env` a git ni lo compartas. Solo `.env.example` (sin valores reales) va en el repositorio.

## 3. Primer arranque

```
docker compose up -d --build
```

La primera vez tarda unos minutos. una vez creado no ES NECESARIO CREAR NINGUNA BASE DE DATOS NI TABLA a mano, al arrancar el sisitema lo hace por si solo lo siguiente.

1. crea la base de datos y el usuario (con los valores del .env),
2. crea todas las tablas, llaves foráneas y restricciones (migraciones),
3. crea los 4 roles y las unidades de medida (Pieza, Caja, Paquete, Litro),
4. crea el usuario administrador con ADMIN_CORREO / ADMIN_PASSWORD,
5. crea el bucket de archivos.

comando para verificar que todo esté levantado:

```
docker compose ps
docker compose logs backend
```

En los logs debe aparecer `Usuario administrador creado exitosamente`, `Bucket de archivos listo` y `Application startup complete`.

Abre `http://SERVIDOR:WEB_PORT` (por ejemplo `http://localhost:8080`) e inicia sesión con el administrador.

### Configuración inicial desde la aplicación

1. **Usuarios → Departamentos:** crea los departamentos de la dependencia.
2. **Usuarios:** crea las cuentas y asigna rol y departamento. Si el administrador va a crear solicitudes, edita su propio usuario y asígnale un departamento.
3. **Catálogo:** crea las categorías y los insumos.
4. **Cambia la contraseña del administrador** inicial.

## 4. Roles

| Rol | Acceso |
|---|---|
| Administrador | Todo. |
| Administrativo | Todo excepto Usuarios. |
| Supervisor / jefe de departamento | Inicio, Insumos, Inventario, Solicitudes, Reportes y Bitácora. |
| Usuario | Inicio, Insumos, Inventario, Reportes y Bitácora (consulta). |

La seguridad real está en el servidor: aunque una pantalla se oculte, el backend valida el rol en cada petición.

## 5. Operación diaria

| Acción | Comando |
|---|---|
| Ver estado | `docker compose ps` |
| Ver logs | `docker compose logs -f backend` |
| Detener (conserva los datos) | `docker compose down` |
| Iniciar de nuevo | `docker compose up -d` |
| Reiniciar un servicio | `docker compose restart backend` |

> **ADVERTENCIA:** nunca ejecutar `docker compose down -v`. La opción `-v` **borra los volúmenes**, es decir, toda la base de datos y todos los archivos adjuntos.

### Actualizar a una versión nueva

```
git pull
docker compose up -d --build
```

Las migraciones se aplican solas al arrancar. Haz un respaldo antes de actualizar.

## 6. Respaldos

Los datos viven en dos volúmenes de Docker: la base de datos (`db_data`) y los archivos adjuntos (`minio_data`). **Respáldalos los dos.**

### Base de datos

```
docker compose exec -T db sh -c 'pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB" > /tmp/respaldo.sql'
docker compose cp db:/tmp/respaldo.sql ./respaldo.sql
```

### Archivos adjuntos

Primero consulta el nombre exacto del volumen:

```
docker volume ls
```

Será algo como `<carpeta>_minio_data`. Luego (Linux/macOS):

```
docker run --rm -v <carpeta>_minio_data:/data -v "$(pwd)":/backup alpine tar czf /backup/archivos.tgz -C /data .
```

En PowerShell, reemplaza `"$(pwd)"` por `"${PWD}"`.

Guarda ambos archivos **fuera del servidor** (otro equipo, disco externo o carpeta de red) y prueba restaurarlos de vez en cuando.

### Restaurar la base de datos

Sobre una instalación que ya arrancó (con las tablas creadas):

```
docker compose stop backend
docker compose cp ./respaldo.sql db:/tmp/respaldo.sql
docker compose exec db sh -c 'psql -U "$POSTGRES_USER" "$POSTGRES_DB" -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public;"'
docker compose exec db sh -c 'psql -U "$POSTGRES_USER" "$POSTGRES_DB" -f /tmp/respaldo.sql'
docker compose start backend
```

### Restaurar los archivos adjuntos

```
docker compose stop minio
docker run --rm -v <carpeta>_minio_data:/data -v "$(pwd)":/backup alpine sh -c "rm -rf /data/* && tar xzf /backup/archivos.tgz -C /data"
docker compose start minio
```

## 7. Base de datos

### Cómo se crea

La base de datos PostgreSQL la crea y la inicializa el propio sistema al ejecutar `docker compose up -d --build` (ver sección 3). La estructura (tablas, llaves foráneas y restricciones) se genera con migraciones, que están en `Backend/alembic/versions/`; los datos iniciales (roles, unidades y administrador) los crea `Backend/seed.py`. Ambos pasos son automáticos y se pueden repetir sin duplicar nada.

Cada instalación tiene **su propia base de datos**: una instalación nueva arranca solo con la estructura y el administrador, sin datos de otras instalaciones.

### Documentación de la estructura

En la carpeta `BaseDeDatos/` hay una copia legible de la estructura:

- `esquema.sql`: script con las tablas, llaves primarias y foráneas, restricciones e índices.
- `diagrama-er.png`: diagrama entidad-relación.
- Diccionario de datos: descripción de cada tabla y columna.

`esquema.sql` es **solo de referencia**. No lo ejecutes sobre la base creada por Docker (ya tiene las tablas y daría errores de "ya existe"). Sirve para revisar el diseño o para montar la estructura en un PostgreSQL aparte, sin Docker; en ese caso hay que ejecutar además `seed.py` para crear los roles, las unidades y el administrador.

### Consultar y modificar la base con una herramienta externa

Por seguridad, la base de datos **no está abierta** hacia afuera: solo el backend puede conectarse a ella. Para consultarla con DBeaver, pgAdmin u otra herramienta, hay dos formas.

#### Opción A: abrir un puerto en este equipo

1. Copia el archivo de ejemplo:

   ```
   cp docker-compose.override.yml.example docker-compose.override.yml
   ```
   (En PowerShell: `Copy-Item docker-compose.override.yml.example docker-compose.override.yml`)

2. Aplica el cambio:

   ```
   docker compose up -d
   ```

3. Conéctate con estos datos:

   | Campo | Valor |
   |---|---|
   | Host | `localhost` |
   | Puerto | `5433` |
   | Base de datos | el `DB_NAME` de tu `.env` |
   | Usuario | el `DB_USER` de tu `.env` |
   | Contraseña | el `DB_PASSWORD` de tu `.env` |

4. Cuando termines, borra `docker-compose.override.yml` y ejecuta `docker compose up -d` para cerrar el puerto.

**Sobre el puerto 5433:** es el puerto *de este equipo* por el que se llega a la base que vive dentro de Docker; **no** es el puerto de ningún PostgreSQL que ya tengas instalado. Si el 5433 está ocupado, define `DB_PUERTO_LOCAL=<otro puerto libre>` en el `.env`. Evita el 5432 si tienes un PostgreSQL propio, porque chocaría con él. El backend no usa este puerto: se conecta por dentro de Docker.

**Alcance:** el puerto se abre solo en `127.0.0.1`, es decir, **únicamente se puede entrar desde el mismo equipo donde corre Docker**. No abras la base de datos a toda la red.

#### Opción B: consola SQL sin abrir puertos

```
docker compose exec db sh -c 'psql -U "$POSTGRES_USER" "$POSTGRES_DB"'
```

#### Usuario de solo lectura (recomendado para revisores)

Modificar los datos directamente se salta las reglas de la aplicación (bitácora, validación de existencias) y puede dejar el inventario incoherente. Para quien solo necesite revisar, crea un usuario que solo pueda consultar. Conéctate a la base con el usuario principal y ejecuta (cambia `mod_insumos` por tu `DB_NAME`):

```sql
CREATE ROLE consulta LOGIN PASSWORD 'una_contrasena_solo_letras_y_numeros';
GRANT CONNECT ON DATABASE mod_insumos TO consulta;
GRANT USAGE ON SCHEMA public TO consulta;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO consulta;
```

### Administración de la base en un servidor

Quien administra el servidor (TI) puede consultar y modificar PostgreSQL directamente:

- **Desde el propio servidor:** con la Opción B.
- **Desde su equipo, mediante un túnel SSH:** con el override activado en el servidor (que abre el puerto solo en `127.0.0.1`), ejecuta en su equipo:

  ```
  ssh -L 5433:localhost:5433 usuario@servidor
  ```

  y conecta la herramienta a `localhost:5433`.

No abras el puerto de la base de datos a la red de la oficina. Antes de modificar datos a mano, haz un respaldo (sección 6): los cambios directos no quedan en la bitácora ni pasan por las validaciones del sistema.

## 8. Despliegue en un servidor

El sistema se despliega igual que en cualquier equipo: los usuarios entran con su navegador a `http://SERVIDOR:WEB_PORT`. Solo el frontend está publicado; la base de datos y el almacén de archivos no tienen puertos abiertos.

Para un uso real, además:

- **HTTPS:** colócalo detrás de un proxy inverso con certificado de la dependencia. Sin HTTPS, las contraseñas viajan sin cifrar por la red.
- **Inicio automático:** los servicios tienen `restart: unless-stopped`. En Linux, activa también Docker al iniciar el servidor: `sudo systemctl enable docker`.
- **Respaldos programados** de la base y de los archivos (sección 6), guardados fuera del servidor.
- **Secretos propios** en el `.env` de producción, distintos de los de desarrollo.
- **Cortafuegos:** permite únicamente el puerto `WEB_PORT` (y SSH para administración).

## 9. Seguridad

- Solo el frontend se publica hacia afuera (`WEB_PORT`).
- Cambia `SECRET_KEY` y las contraseñas si sospechas que se expusieron. Al cambiar `SECRET_KEY` todas las sesiones abiertas se cierran.
- La bitácora es de solo lectura desde el sistema: no se puede editar ni borrar desde la aplicación.
- Archivos adjuntos permitidos: `.xml`, `.xlsx`, `.pdf`, `.jpg`, `.jpeg`, `.png`, máximo 10 MB cada uno.
- `.env` y `docker-compose.override.yml` están en `.gitignore` y no deben subirse al repositorio.

### Consola de MinIO (opcional, solo para mantenimiento)

Por seguridad no está publicada. Si necesitas abrirla, añade al archivo `docker-compose.override.yml` (créalo si no existe):

```yaml
services:
  minio:
    ports:
      - "127.0.0.1:9001:9001"
```

Ejecuta `docker compose up -d` y abre `http://localhost:9001` **desde el propio servidor**. Cuando termines, quita esa parte y vuelve a ejecutar `docker compose up -d`.

## 10. Solución de problemas

| Síntoma | Qué revisar |
|---|---|
| `docker compose up` se detiene diciendo que falta `ADMIN_CORREO` o `ADMIN_PASSWORD` | Falta alguna variable en `.env`. |
| `failed to connect to the docker API` | Docker Desktop no está abierto: ábrelo y espera a que termine de iniciar. |
| El backend se reinicia en bucle | `docker compose logs backend`: suele ser una variable mal escrita o una contraseña con símbolos raros. |
| No se puede iniciar sesión | Usa el `ADMIN_CORREO` / `ADMIN_PASSWORD` del `.env`. Solo se crea la primera vez; si cambias esos valores después, no se modifica un usuario existente. |
| Error al subir archivos (503) | MinIO está caído: `docker compose ps` y `docker compose restart minio`. La entrada se guarda y se pueden reintentar los archivos. |
| El puerto ya está en uso | Cambia `WEB_PORT` en `.env` y ejecuta `docker compose up -d`. |
| No puedo conectarme a la base con DBeaver | Revisa que exista `docker-compose.override.yml`, que hayas ejecutado `docker compose up -d` después, y que el puerto (5433) esté libre. |

## 11. Estructura del proyecto

```
Backend/                              API (FastAPI), modelos, migraciones (alembic), seed.py
Frontend/                             Aplicación web (React + Vite) y nginx.conf
BaseDeDatos/                          esquema.sql, diagrama y diccionario de datos
docker-compose.yml                    Servicios: base de datos, archivos, backend y frontend
docker-compose.override.yml.example   Ejemplo para abrir la base de datos a este equipo
.env.example                          Plantilla de variables de configuración
```

## 12. Limitaciones conocidas

- La autorización de una solicitud es total (se aprueba o se rechaza completa); la entrega sí puede ser parcial.
- Los cambios en insumos, categorías, departamentos y proveedores no se registran en la bitácora.
- No hay pantalla de recuperación de contraseña: la restablece un administrador desde Usuarios.
- Falto implementar la lectura de comprobantes o tickets (rntre los archivos permitidos, como.xml, pdf, png, etc) para el llenado automatico.