from pydantic_settings import BaseSettings, SettingsConfigDict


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
    debug: bool = False
    db_url: str


settings = Settings()
