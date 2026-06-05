import json
from pathlib import Path
from typing import Any, Dict, Optional
from sqlalchemy import create_engine, inspect
from sqlalchemy.engine import Engine
from .config import settings

SUPPORTED_DRIVERS = {
    "postgresql": "postgresql+psycopg2",
    "mysql": "mysql+pymysql",
    "sqlite": "sqlite",
}

class DatabaseConnectionManager:
    def __init__(self):
        self._cache: Dict[str, Engine] = {}
        self.data_folder = settings.data_folder
        self.data_folder.mkdir(parents=True, exist_ok=True)
        self.connection_store = self.data_folder / "connections.json"
        if not self.connection_store.exists():
            self.connection_store.write_text("[]", encoding="utf-8")

    def build_url(self, driver: str, host: Optional[str], port: Optional[int], database: str, username: Optional[str], password: Optional[str]) -> str:
        driver_name = SUPPORTED_DRIVERS.get(driver)
        if not driver_name:
            raise ValueError(f"Unsupported driver: {driver}")
        if driver == "sqlite":
            return f"{driver_name}:///{database}"
        auth = f"{username}:{password}@" if username and password else ""
        host_port = f"{host}:{port}" if port else host
        return f"{driver_name}://{auth}{host_port}/{database}"

    def get_engine(self, connection_id: str, url: str) -> Engine:
        if connection_id not in self._cache:
            engine = create_engine(url, future=True)
            self._cache[connection_id] = engine
        return self._cache[connection_id]

    def get_inspector(self, engine: Engine):
        return inspect(engine)

    def read_connections(self) -> Any:
        return json.loads(self.connection_store.read_text(encoding="utf-8"))

    def write_connections(self, connections: Any) -> None:
        self.connection_store.write_text(json.dumps(connections, indent=2), encoding="utf-8")

connection_manager = DatabaseConnectionManager()
