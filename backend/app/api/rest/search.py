from fastapi import APIRouter, HTTPException, Query
from ..schemas import SearchResponse
from ..services.metadata_service import metadata_service

router = APIRouter()

@router.get("/", response_model=SearchResponse)
def search(connection_id: str = Query(...), q: str = Query(...)):
    if not q:
        raise HTTPException(status_code=400, detail="Query parameter q is required")
    results = metadata_service.search(connection_id, q)
    return SearchResponse(results=[result.model_dump() for result in results])
