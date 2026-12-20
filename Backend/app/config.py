from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy.engine import URL

# Ruta al .env de la carpeta Backend, sin importar desde dónde se ejecute
RUTA_ENV = Path(__file__).resolve().parent.parent / ".env"


class Settings(BaseSettings):
    db_host: str = "localhost"
    db_port: int = 5432
    db_name: str
    db_user: str
    db_password: str
    secret_key: str
    jwt_algoritmo: str = "HS256"
    jwt_minutos:int = 60
    admin_correo: str | None = None
    admin_password: str | None = None
    
    minio_endpoint: str
    minio_secure: bool = False
    minio_access_key: str
    minio_secret_key: str
    minio_bucket: str

    model_config = SettingsConfigDict(env_file=RUTA_ENV, extra="ignore")

    @property
    def database_url(self) -> URL:
        # URL.create arma la dirección escapando bien símbolos raros en la contraseña
        return URL.create(
            drivername="postgresql+psycopg",
            username=self.db_user,
            password=self.db_password,
            host=self.db_host,
            port=self.db_port,
            database=self.db_name,
        )


settings = Settings()