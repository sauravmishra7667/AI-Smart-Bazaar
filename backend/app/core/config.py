from pydantic_settings import BaseSettings, SettingsConfigDict
class Settings(BaseSettings):
    database_url: str = "postgresql+psycopg://bazaar:bazaar@localhost:5432/bazaar"
    redis_url: str = "redis://localhost:6379/0"
    jwt_secret: str = "change-me"
    gemini_api_key: str = ""
    openai_api_key: str = ""
    model_config = SettingsConfigDict(env_file='.env', extra='ignore')
settings = Settings()
