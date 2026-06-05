import json
import uuid
from datetime import datetime
from pathlib import Path
from sqlalchemy import create_engine, MetaData, Table, Column, String, Text, DateTime
from sqlalchemy.engine import Engine
from ..config import settings

class SnapshotRepository:
    def __init__(self):
        self.db_path = settings.data_folder / "metadata_snapshots.db"
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self.engine: Engine = create_engine(f"sqlite:///{self.db_path}", future=True)
        self.metadata = MetaData()
        self.snapshots = Table(
            "snapshots",
            self.metadata,
            Column("id", String(36), primary_key=True),
            Column("connection_id", String, nullable=False),
            Column("workspace", String, nullable=False, default="default"),
            Column("created_at", DateTime, nullable=False),
            Column("schema_json", Text, nullable=False),
        )
        self.metadata.create_all(self.engine)

    def save_snapshot(self, connection_id: str, workspace: str, schema: dict) -> dict:
        record_id = str(uuid.uuid4())
        payload = {
            "id": record_id,
            "connection_id": connection_id,
            "workspace": workspace,
            "created_at": datetime.utcnow(),
            "schema_json": json.dumps(schema),
        }
        with self.engine.begin() as conn:
            conn.execute(self.snapshots.insert().values(**payload))
        return {
            "id": record_id,
            "connection_id": connection_id,
            "workspace": workspace,
            "created_at": payload["created_at"].isoformat() + "Z",
            "schema": schema,
        }

    def list_snapshots(self, connection_id: str, workspace: str = "default") -> list[dict]:
        with self.engine.connect() as conn:
            result = conn.execute(
                self.snapshots.select().where(
                    (self.snapshots.c.connection_id == connection_id)
                    & (self.snapshots.c.workspace == workspace)
                ).order_by(self.snapshots.c.created_at.desc())
            )
            return [
                {
                    "id": row["id"],
                    "connection_id": row["connection_id"],
                    "workspace": row["workspace"],
                    "created_at": row["created_at"].isoformat() + "Z",
                    "schema": json.loads(row["schema_json"]),
                }
                for row in result
            ]

import uuid

snapshot_repository = SnapshotRepository()
