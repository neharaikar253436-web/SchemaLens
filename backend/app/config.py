from pathlib import Path
from typing import List
from pydantic import BaseSettings, AnyUrl

class Settings(BaseSettings):
    environment: str = "development"
    data_folder: Path = Path(__file__).resolve().parent.parent.parent / "data"
    cors_origins: List[str] = ["http://localhost:5173", "http://localhost:3000"]
    graphql_path: str = "/api/graphql"

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"

settings = Settings()
