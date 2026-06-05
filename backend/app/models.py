from enum import Enum
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field

class DatabaseDriver(str, Enum):
    postgresql = "postgresql"
    mysql = "mysql"
    sqlite = "sqlite"

class ConnectionInfo(BaseModel):
    id: str
    name: str
    driver: DatabaseDriver
    host: Optional[str] = None
    port: Optional[int] = None
    database: str
    username: Optional[str] = None
    password: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None
    workspace: str = "default"

class SnapshotInfo(BaseModel):
    id: str
    connection_id: str
    workspace: str = "default"
    created_at: str
    schema: Dict[str, Any]

class ColumnInfo(BaseModel):
    name: str
    type: str
    nullable: bool
    default: Optional[str] = None
    primary_key: bool = False

class ForeignKeyInfo(BaseModel):
    name: Optional[str] = None
    constrained_columns: List[str]
    referred_table: str
    referred_columns: List[str]

class TableInfo(BaseModel):
    name: str
    columns: List[ColumnInfo]
    foreign_keys: List[ForeignKeyInfo] = Field(default_factory=list)
    schema: Optional[str] = None

class SchemaDocument(BaseModel):
    connection_id: str
    tables: List[TableInfo]

class SearchResult(BaseModel):
    connection_id: str
    table: str
    column: Optional[str] = None
    type: Optional[str] = None
    foreign_key: Optional[str] = None
