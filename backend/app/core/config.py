from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    APP_NAME: str = "CareerPilot AI"
    APP_ENV: str = "development"
    SECRET_KEY: str = "change-me-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    DATABASE_URL: str = "postgresql+asyncpg://careerpilot:careerpilot123@localhost:5432/careerpilot_db"
    SYNC_DATABASE_URL: str = "postgresql://careerpilot:careerpilot123@localhost:5432/careerpilot_db"

    REDIS_URL: str = "redis://localhost:6379/0"

    GOOGLE_API_KEY: str = ""
    OPENAI_API_KEY: str = ""

    ALLOWED_ORIGINS: str = "http://localhost:3000,http://127.0.0.1:3000"

    UPLOAD_DIR: str = "./uploads"
    MAX_FILE_SIZE_MB: int = 10

    @property
    def cors_origins(self) -> List[str]:
        return [o.strip() for o in self.ALLOWED_ORIGINS.split(",")]

    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()
