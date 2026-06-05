from fastapi import APIRouter, HTTPException, Query
from ..schemas import ConnectionCreateRequest, ConnectionResponse
from ..services.connection_service import connection_service

router = APIRouter()

@router.get("/", response_model=list[ConnectionResponse])
def list_connections(workspace: str | None = Query(None, description="Workspace filter")):
    return connection_service.list_connections(workspace)

@router.post("/", response_model=ConnectionResponse)
def create_connection(payload: ConnectionCreateRequest):
    try:
        return connection_service.create_connection(payload.model_dump())
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

@router.get("/{connection_id}", response_model=ConnectionResponse)
def get_connection(connection_id: str):
    try:
        return connection_service.get_connection(connection_id)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
