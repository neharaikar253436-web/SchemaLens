from typing import List
from ..models import ConnectionInfo
from ..repositories.connection_repository import connection_repository
from ..database import connection_manager

class ConnectionService:
    def list_connections(self, workspace: str | None = None) -> List[ConnectionInfo]:
        return connection_repository.list_connections(workspace)

    def get_connection(self, connection_id: str) -> ConnectionInfo:
        connection = connection_repository.get_connection(connection_id)
        if not connection:
            raise ValueError(f"Connection not found: {connection_id}")
        return connection

    def create_connection(self, payload: dict) -> ConnectionInfo:
        connection = connection_repository.save_connection(payload)
        if connection.driver == "sqlite":
            connection_manager.get_engine(connection.id, connection_manager.build_url(connection.driver, None, None, connection.database, None, None))
        return connection

    def build_engine(self, connection: ConnectionInfo):
        url = connection_manager.build_url(
            driver=connection.driver,
            host=connection.host,
            port=connection.port,
            database=connection.database,
            username=connection.username,
            password=connection.password,
        )
        return connection_manager.get_engine(connection.id, url)

connection_service = ConnectionService()
