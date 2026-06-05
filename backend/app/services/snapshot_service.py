from ..repositories.snapshot_repository import snapshot_repository

class SnapshotService:
    def save_snapshot(self, connection_id: str, workspace: str, schema: dict) -> dict:
        return snapshot_repository.save_snapshot(connection_id, workspace, schema)

    def list_snapshots(self, connection_id: str, workspace: str = "default") -> list[dict]:
        return snapshot_repository.list_snapshots(connection_id, workspace)

snapshot_service = SnapshotService()
