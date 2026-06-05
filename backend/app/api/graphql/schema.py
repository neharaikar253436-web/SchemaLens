import strawberry
from typing import List, Optional
from strawberry.scalars import JSON
from ..services.connection_service import connection_service
from ..services.metadata_service import metadata_service
from ..services.snapshot_service import snapshot_service

@strawberry.input
class ConnectionInput:
    name: str
    driver: str
    host: Optional[str] = None
    port: Optional[int] = None
    database: str
    username: Optional[str] = None
    password: Optional[str] = None
    workspace: Optional[str] = None

@strawberry.type
class ForeignKeyType:
    name: Optional[str]
    constrained_columns: List[str]
    referred_table: str
    referred_columns: List[str]

@strawberry.type
class ColumnType:
    name: str
    type: str
    nullable: bool
    default: Optional[str]
    primary_key: bool

@strawberry.type
class TableType:
    name: str
    columns: List[ColumnType]
    foreign_keys: List[ForeignKeyType]

@strawberry.type
class ConnectionType:
    id: str
    name: str
    driver: str
    host: Optional[str]
    port: Optional[int]
    database: str
    username: Optional[str]
    workspace: Optional[str]

@strawberry.type
class SnapshotType:
    id: str
    connection_id: str
    workspace: str
    created_at: str
    schema: JSON

@strawberry.type
class SchemaQuery:
    @strawberry.field
    def connections(self, workspace: Optional[str] = None) -> List[ConnectionType]:
        return [ConnectionType(**conn.model_dump()) for conn in connection_service.list_connections(workspace)]

    @strawberry.field
    def connection(self, connection_id: str) -> Optional[ConnectionType]:
        connection = connection_service.get_connection(connection_id)
        return ConnectionType(**connection.model_dump())

    @strawberry.field
    def schema(self, connection_id: str) -> List[TableType]:
        schema_doc = metadata_service.load_schema(connection_id)
        return [TableType(
            name=table.name,
            columns=[ColumnType(**col.model_dump()) for col in table.columns],
            foreign_keys=[ForeignKeyType(**fk.model_dump()) for fk in table.foreign_keys],
        ) for table in schema_doc.tables]

    @strawberry.field
    def snapshots(self, connection_id: str, workspace: Optional[str] = "default") -> List[SnapshotType]:
        results = snapshot_service.list_snapshots(connection_id, workspace)
        return [SnapshotType(**snapshot) for snapshot in results]

@strawberry.type
class SchemaMutation:
    @strawberry.mutation
    def create_connection(self, connection_input: ConnectionInput) -> ConnectionType:
        payload = connection_input.__dict__
        if payload.get("workspace") is None:
            payload["workspace"] = "default"
        connection = connection_service.create_connection(payload)
        return ConnectionType(**connection.model_dump())

    @strawberry.mutation
    def refresh_schema(self, connection_id: str) -> bool:
        return metadata_service.refresh_schema(connection_id)

    @strawberry.mutation
    def save_snapshot(self, connection_id: str, workspace: Optional[str] = "default") -> SnapshotType:
        schema_doc = metadata_service.load_schema(connection_id)
        snapshot = snapshot_service.save_snapshot(
            connection_id,
            workspace,
            {"tables": [table.model_dump() for table in schema_doc.tables]},
        )
        return SnapshotType(**snapshot)

graphql_schema = strawberry.Schema(query=SchemaQuery, mutation=SchemaMutation)
