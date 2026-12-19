from pydantic_settings import BaseSettings, SettingsConfigDict

from enums import EnvEnum


class JWTSettings(BaseSettings):
    secret_key: str
    admin_password_hash: str
    algorithm: str = "HS256"
    access_token_expiration_minutes: int = 30

























class Settings(BaseSettings):
    """
    Represent application environment variables.
    """

    model_config = SettingsConfigDict(
        env_file=".env",
        env_nested_delimiter="__",
        frozen=True,
        env_file_encoding="utf-8",
        extra="ignore",
    )

    project_version: str = "0.1.0"
    env: EnvEnum = EnvEnum.PROD
    db_url: str
    jwt: JWTSettings
    cors_origins: list[str]


settings = Settings()
