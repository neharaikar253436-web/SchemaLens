from fastapi import APIRouter, HTTPException, Query
from ..schemas import SchemaResponse, SchemaCompareResponse, SnapshotResponse
from ..services.metadata_service import metadata_service
from ..services.snapshot_service import snapshot_service

router = APIRouter()

@router.get("/{connection_id}", response_model=SchemaResponse)
def get_schema(connection_id: str):
    try:
        schema_doc = metadata_service.load_schema(connection_id)
        return SchemaResponse(tables=schema_doc.tables)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))

@router.get("/compare", response_model=SchemaCompareResponse)
def compare_schemas(source_id: str = Query(...), target_id: str = Query(...)):
    try:
        return metadata_service.compare(source_id, target_id)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))

@router.get("/{connection_id}/export")
def export_schema(connection_id: str):
    try:
        schema_doc = metadata_service.load_schema(connection_id)
        return {
            "connection_id": schema_doc.connection_id,
            "tables": [table.model_dump() for table in schema_doc.tables],
        }
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))

@router.post("/{connection_id}/snapshots", response_model=SnapshotResponse)
def create_snapshot(connection_id: str, workspace: str = Query("default", description="Workspace for this snapshot")):
    try:
        schema_doc = metadata_service.load_schema(connection_id)
        snapshot = snapshot_service.save_snapshot(
            connection_id,
            workspace,
            {"tables": [table.model_dump() for table in schema_doc.tables]},
        )
        return SnapshotResponse(**snapshot)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))

@router.get("/{connection_id}/snapshots", response_model=list[SnapshotResponse])
def list_snapshots(connection_id: str, workspace: str = Query("default", description="Workspace filter")):
    return snapshot_service.list_snapshots(connection_id, workspace)
