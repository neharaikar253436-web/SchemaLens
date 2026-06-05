from typing import Dict, List, Optional
from pydantic import BaseModel
from .models import ColumnInfo, ConnectionInfo, ForeignKeyInfo, TableInfo

class ConnectionCreateRequest(BaseModel):
    name: str
    driver: str
    host: Optional[str] = None
    port: Optional[int] = None
    database: str
    username: Optional[str] = None
    password: Optional[str] = None
    workspace: str = "default"

class ConnectionResponse(ConnectionInfo):
    pass

class SnapshotResponse(BaseModel):
    id: str
    connection_id: str
    workspace: str
    created_at: str
    schema: Dict[str, Any]

class TableResponse(TableInfo):
    pass

class SchemaResponse(BaseModel):
    tables: List[TableResponse]

class SearchResponse(BaseModel):
    results: List[dict]

class SchemaCompareResponse(BaseModel):
    source_id: str
    target_id: str
    missing_in_source: List[str]
    missing_in_target: List[str]
    differences: List[str]
