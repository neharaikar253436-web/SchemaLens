from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from strawberry.fastapi import GraphQLRouter
from .config import settings
from .api.rest import connections, schema, search
from .api.graphql.schema import graphql_schema

app = FastAPI(
    title="SchemaLens",
    description="Schema discovery and metadata explorer for PostgreSQL, MySQL, and SQLite.",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(connections.router, prefix="/api/connections", tags=["Connections"])
app.include_router(schema.router, prefix="/api/schema", tags=["Schema"])
app.include_router(search.router, prefix="/api/search", tags=["Search"])

graphql_app = GraphQLRouter(graphql_schema)
app.include_router(graphql_app, prefix="/api/graphql")

@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": "SchemaLens"}
