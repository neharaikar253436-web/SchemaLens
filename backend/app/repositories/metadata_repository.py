from typing import Dict, List
from sqlalchemy.engine import Engine
from sqlalchemy import inspect
from ..models import ColumnInfo, ForeignKeyInfo, TableInfo

class MetadataRepository:
    def introspect(self, engine: Engine) -> List[TableInfo]:
        inspector = inspect(engine)
        tables = []
        for table_name in inspector.get_table_names():
            columns = [
                ColumnInfo(
                    name=col["name"],
                    type=str(col["type"]),
                    nullable=col.get("nullable", True),
                    default=str(col.get("default")) if col.get("default") is not None else None,
                    primary_key=col.get("primary_key", False),
                )
                for col in inspector.get_columns(table_name)
            ]
            foreign_keys = [
                ForeignKeyInfo(
                    name=fk.get("name"),
                    constrained_columns=fk.get("constrained_columns", []),
                    referred_table=fk.get("referred_table"),
                    referred_columns=fk.get("referred_columns", []),
                )
                for fk in inspector.get_foreign_keys(table_name)
            ]
            tables.append(TableInfo(name=table_name, columns=columns, foreign_keys=foreign_keys))
        return tables

metadata_repository = MetadataRepository()
