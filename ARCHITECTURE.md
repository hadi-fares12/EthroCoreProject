# Project Architecture & Schema

This document provides a comprehensive overview of the **EthroCore AI Agent Platform**, built from scratch using Docker, React, and Python FastAPI.

## 1. High-Level Architecture

The application is containerized using Docker and consists of two main services: `frontend` and `backend`.

```mermaid
graph TD
    User[User Browser] <-->|HTTP:5173| Frontend[Frontend (React/Vite)]
    Frontend <-->|HTTP:8000| Backend[Backend (FastAPI)]
    Backend <-->|Read/Write| DB[(SQLite Database)]
    Backend <-->|API Call| Google[Google Gemini API]
```

## 2. Docker Configuration ("From 0")

The project uses **Docker Compose** to orchestrate the services.

- **`docker-compose.yml`**:
    - **Service: Frontend**
        - Image: Built from `./Frontend` (Node.js 20 -> Nginx)
        - Port: Host `5173` -> Container `80`
    - **Service: Backend**
        - Image: Built from `./Backend` (Python 3.9 Slim)
        - Port: Host `8000` -> Container `8000`
        - Volume: Maps `./Backend` to `/app` (for hot reloading)
        - Environment: Passes `GEMINI_API_KEY` from `.env`

## 3. Database Schema

The backend uses **SQLite** (file: `sql_app.db`) with **SQLAlchemy** ORM.

### Tables
1.  **`agents`**
    - `id`: Integer (Primary Key)
    - `name`: String
    - `system_prompt`: Text
    - `model_selection`: String (e.g., `gemini-1.5-flash`)
    - `created_at`: DateTime

2.  **`conversations`**
    - `id`: Integer (Primary Key)
    - `agent_id`: Integer (Foreign Key -> `agents.id`)
    - `role`: String (`user` or `assistant`)
    - `content`: Text
    - `created_at`: DateTime

## 4. Backend Schema (FastAPI)

Located in `./Backend/app`.

- **Core Files**:
    - `main.py`: Application entry point, API routes.
    - `models.py`: Database table definitions.
    - `schemas.py`: Pydantic models for data validation (Request/Response bodies).
    - `database.py`: SQLite connection handling.
    - `llm_service.py`: Logic for communicating with Google Gemini API.
    - `metrics_service.py`: Real-time WebSocket logic for the dashboard.

- **Key API Endpoints**:
    - `POST /agents/`: Create a new agent.
    - `GET /agents/`: List all agents.
    - `POST /agents/{id}/chat`: Send a message to an agent.
    - `WS /ws/metrics`: WebSocket for real-time latency/token tracking.

## 5. Frontend Schema (React)

Located in `./Frontend/src`.

- **Tech**: React 19, Vite, Tailwind CSS, Axios, Lucide Icons.
- **Key Components**:
    - `AgentWorkspace.jsx`: UI for listing, creating, and editing agents.
    - `ChatInterface.jsx`: The chat window UI.
    - `AnalyticsDashboard.jsx`: Real-time graphs for tokens/latency.
- **State**: Uses React `useState` and `useEffect` for local state management.

## 6. Using the Free Tier API

This project is fully compatible with the **Google Gemini Free Tier**.

### Configuration
1.  **API Key**: Ensure your key is in the `Backend/.env` file:
    ```env
    GEMINI_API_KEY=your_actual_key_here
    ```
2.  **Rate Limits**: The Free Tier has strict limits (e.g., 15 requests per minute).
    - **Quota Monitor**: The application handles "429 Quota Exceeded" errors gracefully.
    - **Dashboard**: If you hit the limit, the dashboard correctly reports **0 tokens**, so you know the request didn't count against your quota (because it failed).
    - **Wait Time**: If the agent stops replying, wait ~60 seconds for the quota to reset.
