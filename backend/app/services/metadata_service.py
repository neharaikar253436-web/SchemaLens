from typing import List
from ..models import SearchResult, SchemaDocument, TableInfo
from ..repositories.metadata_repository import metadata_repository
from .connection_service import connection_service

class MetadataService:
    def load_schema(self, connection_id: str) -> SchemaDocument:
        connection = connection_service.get_connection(connection_id)
        engine = connection_service.build_engine(connection)
        tables = metadata_repository.introspect(engine)
        return SchemaDocument(connection_id=connection_id, tables=tables)

    def search(self, connection_id: str, query: str) -> List[SearchResult]:
        schema = self.load_schema(connection_id)
        candidate = query.lower()
        results = []
        for table in schema.tables:
            if candidate in table.name.lower():
                results.append(SearchResult(connection_id=connection_id, table=table.name))
            for column in table.columns:
                if candidate in column.name.lower() or candidate in column.type.lower():
                    results.append(
                        SearchResult(
                            connection_id=connection_id,
                            table=table.name,
                            column=column.name,
                            type=column.type,
                        )
                    )
            for fk in table.foreign_keys:
                if candidate in fk.referred_table.lower() or any(candidate in c.lower() for c in fk.constrained_columns):
                    results.append(
                        SearchResult(
                            connection_id=connection_id,
                            table=table.name,
                            foreign_key=fk.name or "+".join(fk.constrained_columns),
                        )
                    )
        return results

    def compare(self, source_id: str, target_id: str):
        source_schema = self.load_schema(source_id)
        target_schema = self.load_schema(target_id)
        source_map = {table.name: table for table in source_schema.tables}
        target_map = {table.name: table for table in target_schema.tables}
        missing_in_source = [name for name in target_map if name not in source_map]
        missing_in_target = [name for name in source_map if name not in target_map]
        differences = []
        for table_name in source_map.keys() & target_map.keys():
            source_table = source_map[table_name]
            target_table = target_map[table_name]
            source_columns = {col.name: col for col in source_table.columns}
            target_columns = {col.name: col for col in target_table.columns}
            for col in source_columns.keys() ^ target_columns.keys():
                differences.append(f"Column difference in {table_name}: {col}")
        return {
            "source_id": source_id,
            "target_id": target_id,
            "missing_in_source": missing_in_source,
            "missing_in_target": missing_in_target,
            "differences": differences,
        }

    def refresh_schema(self, connection_id: str) -> bool:
        self.load_schema(connection_id)
        return True

metadata_service = MetadataService()
