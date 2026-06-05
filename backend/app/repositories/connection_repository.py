import uuid
from typing import List, Optional
from .database import connection_manager
from ..models import ConnectionInfo

class ConnectionRepository:
    def list_connections(self, workspace: str | None = None) -> List[ConnectionInfo]:
        raw = connection_manager.read_connections()
        connections = [ConnectionInfo(**item) for item in raw]
        if workspace:
            return [conn for conn in connections if conn.workspace == workspace]
        return connections

    def get_connection(self, connection_id: str) -> Optional[ConnectionInfo]:
        return next((conn for conn in self.list_connections() if conn.id == connection_id), None)

    def save_connection(self, data: dict) -> ConnectionInfo:
        connections = connection_manager.read_connections()
        connection_id = str(uuid.uuid4())
        item = {"id": connection_id, "workspace": "default", **data}
        connections.append(item)
        connection_manager.write_connections(connections)
        return ConnectionInfo(**item)

connection_repository = ConnectionRepository()
