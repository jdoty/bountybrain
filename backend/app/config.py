from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str = "sqlite:///data/bountybrain.db"
    anthropic_api_key: str = ""
    hackerone_api_username: str = ""
    hackerone_api_token: str = ""
    recon_timeout: int = 3600
    recon_max_concurrent: int = 5

    model_config = {"env_file": ".env", "extra": "ignore"}


settings = Settings()
