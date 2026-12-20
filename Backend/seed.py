from getpass import getpass
from sqlalchemy import select
from pwdlib import PasswordHash

from app.config import settings
from app.database import SessionLocal
from app.models.rol import Rol
from app.models.unidad import Unidad
from app.models.usuario import Usuario

ROLES = ["administrador", "administrativo", "supervisor", "usuario"]
UNIDADES = ["Pieza", "Caja", "Paquete", "Litro"]
DEPARTAMENTOS = ["Almacén", "Informática", "Administración"]

password_hash = PasswordHash.recommended()


def pedir_datos():
    """Devuelve (correo, nombre, p_apellido, s_apellido, contrasena)."""
    # Modo automático (Docker): todo viene del entorno
    if settings.admin_correo and settings.admin_password:
        return settings.admin_correo, "Administrador", "Sistema", None, settings.admin_password

    # Modo manual: se pregunta
    correo = input("Correo: ").strip()
    nombre = input("introduzca su nombre: ").strip()
    p_apellido = input("introduzca su primer apellido: ").strip()
    s_apellido = input("introduzca su segundo apellido: ").strip()
    while True:
        contrasena = getpass("Introduzca su contraseña: ")
        repeticion = getpass("Repita la contraseña: ")
        if not contrasena.strip():
            print("La contraseña no puede estar vacía.")
        elif contrasena != repeticion:
            print("Las contraseñas no coinciden, inténtelo de nuevo.")
        else:
            break
    return correo, nombre, p_apellido, s_apellido or None, contrasena


def main():
    db = SessionLocal()
    try:
        print("Configurando los roles...")
        for nombre_rol in ROLES:
            if not db.scalar(select(Rol).where(Rol.nombre == nombre_rol)):
                db.add(Rol(nombre=nombre_rol, activo=True))
                print(f"Rol creado: {nombre_rol}")

        print("\nConfigurando unidades de medida...")
        for nombre_unidad in UNIDADES:
            if not db.scalar(select(Unidad).where(Unidad.nombre == nombre_unidad)):
                db.add(Unidad(nombre=nombre_unidad))
                print(f"Unidad creada: {nombre_unidad}")
        db.commit()

        # Si ya hay un administrador activo, no se crea otro
        rol_admin = db.scalar(select(Rol).where(Rol.nombre == "administrador"))
        hay_admin = db.scalar(select(Usuario).where(Usuario.id_rol == rol_admin.id_rol))
        if hay_admin:
            print("\nYa existe un administrador. No se crea otro.")
            return

        print("\nCreando usuario administrador...")
        correo, nombre, p_apellido, s_apellido, contrasena = pedir_datos()
        if db.scalar(select(Usuario).where(Usuario.correo == correo)):
            print("Ya existe un usuario con ese correo. No se creó otro.")
            return

        db.add(Usuario(
            id_rol=rol_admin.id_rol,
            nombre=nombre,
            p_apellido=p_apellido,
            s_apellido=s_apellido,
            correo=correo,
            contrasena=password_hash.hash(contrasena),
            activo=True,
        ))
        db.commit()
        print("Usuario administrador creado exitosamente.")

    except Exception as e:
        print(f"\nOcurrió un error: {e}")
        db.rollback()
        raise SystemExit(1)   # para que Docker detecte que falló
    finally:
        db.close()


if __name__ == "__main__":
    main()