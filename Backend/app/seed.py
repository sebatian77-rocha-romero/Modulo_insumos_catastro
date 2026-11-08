from getpass import getpass
from sqlalchemy import select
from pwdlib import PasswordHash

from app.database import SessionLocal
from app.models.rol import Rol
from app.models.unidad import Unidad
from app.models.usuario import Usuario

ROLES = ["administrador", "administrativo", "supervisor", "usuario"]
UNIDADES = ["Pieza", "Caja", "Paquete", "Litro"]

password_hash = PasswordHash.recommended()

def main():
    db = SessionLocal()
    try:
        print("configurando los roles")
        for nombre_rol in ROLES:
            rol_existente =db.scalar(select(Rol).where(Rol.nombre == nombre_rol))
            if not rol_existente:
                db.add(Rol(nombre = nombre_rol))
                print(f"Rol creado: {nombre_rol}")
        print("\n configurando unidades de medida... ")
        for nombre_unidad in UNIDADES:
            unidad_existente = db.scalar(select(Unidad).where(Unidad.nombre == nombre_unidad))
            if not unidad_existente:
                db.add(Unidad(nombre = nombre_unidad))
                print(f"Unidad creada: {nombre_unidad}")
        db.commit()
        print("creando usuario")
        correo = input("Correo: ").strip()
        if db.scalar(select(Usuario).where(Usuario.correo == correo)):
            print("Ya existe un usuario con ese correo. No se creó otro.")
            return
        nombre = input("introduzca su nombre: ")
        p_apellido = input("introduzca su primer apellido: ")
        s_apellido = input("introduzca su segundo apellido apellido: ")
        contrasena = getpass("Introduzca su contraseña:")
        repeticion = getpass("vuelve a introducir su contraseña:")

        while contrasena != repeticion:
            print("la contraseña no coincide, vuela a introducirla")
            contrasena = getpass("vuelve a introducir su contraseña:")
            repeticion = getpass("repite la contraseña")
        print("Contraseña aceptada")

        if not contrasena.strip():
            print("La contraseña no puede estar vacia.")
            return
        hash_password = password_hash.hash(contrasena)

        rol_admin = db.scalar(select(Rol).where(Rol.nombre == "administrador"))

        nuevo_usuario = Usuario(
            id_rol=rol_admin.id_rol,
            nombre=nombre,
            p_apellido=p_apellido,
            s_apellido=s_apellido or None,
            correo=correo,
            contrasena=hash_password,
        )
        db.add(nuevo_usuario)
        db.commit()
        print(f"usuario administrador creado exitosamente")

    except Exception as e:
        print(f"\n ocurrio un error: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    main()