# SchemaLens

SchemaLens is an open-source portfolio-grade web application for database metadata discovery and schema exploration. It scans PostgreSQL, MySQL, and SQLite databases and generates interactive metadata views, schema inspection, relationship graphs, and search.

## Core Features

- Database connection manager
- Metadata extraction via SQLAlchemy inspector
- Table and column discovery
- Foreign key mapping and relationship graph rendering
- REST and GraphQL APIs with schema introspection and mutation support
- Schema comparison, JSON export, and persisted metadata snapshots
- Workspace-based connection isolation for multi-project exploration
- React + TypeScript frontend with Material UI and React Flow relationship visualization
- Docker-ready backend and frontend containers

## Architecture

- `backend/`
  - `app/main.py`: FastAPI application entrypoint
  - `app/config.py`: environment settings
  - `app/database.py`: connection manager and engine factory
  - `app/models.py`: domain model definitions
  - `app/schemas.py`: REST API request/response models
  - `app/repositories/`: persistence and metadata introspection
  - `app/services/`: business logic for connections and schema discovery
  - `app/api/`: REST and GraphQL endpoints

- `frontend/`
  - `src/App.tsx`: app router and page composition
  - `src/components/`: reusable UI components
  - `src/pages/`: dashboard and schema explorer views
  - `src/api/`: REST client wrappers

## Getting Started

### Backend

1. Create a Python environment and install dependencies:

   ```bash
   cd backend
   python -m venv .venv
   .\.venv\Scripts\activate
   pip install -r requirements.txt
   ```

2. Run the backend server:

   ```bash
   uvicorn backend.app.main:app --reload --host 0.0.0.0 --port 8000
   ```

3. Open the API docs at `http://localhost:8000/docs`.

### Frontend

1. Install dependencies:

   ```bash
   cd frontend
   npm install
   ```

2. Run the frontend:

   ```bash
   npm run dev
   ```

3. Open the app at `http://localhost:5173`.

### Docker

Run both services with Docker Compose:

```bash
docker compose up --build
```

## API Documentation

### REST

- `GET /api/connections`: list registered database connections
- `POST /api/connections`: create a new connection
- `GET /api/connections/{id}`: get a connection
- `GET /api/schema/{id}`: fetch schema metadata
- `GET /api/schema/{id}/export`: export schema JSON
- `POST /api/schema/{id}/snapshots`: capture a schema snapshot into the local metadata cache
- `GET /api/schema/{id}/snapshots`: list saved schema snapshots
- `GET /api/schema/compare?source_id={id}&target_id={id}`: compare schemas
- `GET /api/search?connection_id={id}&q={query}`: search schema metadata

### GraphQL

- `POST /api/graphql`: GraphQL endpoint for connection and schema introspection
- Supports connection listing and creation, schema refresh, and snapshot persistence
- Optional workspace filtering for connections and snapshots

## Notes

- `backend/data/connections.json` stores connection definitions.
- The backend currently supports metadata introspection via SQLAlchemy inspect.
- The frontend includes a simple relationship diagram and search experience.

## Future Improvements

- Add authentication and user workspace isolation
- Persist stored metadata in Postgres or SQLite
- Add schema change detection and lineage tracking
- Add role-based access controls and audit history
