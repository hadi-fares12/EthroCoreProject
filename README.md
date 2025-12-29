# AI Agent Management Platform

A professional full-stack prototype for managing AI agents, featuring real-time chat and performance analytics.

## Tech Stack

- **Backend**: FastAPI (Python), SQLAlchemy, SQLite, WebSockets.
- **Frontend**: React (Vite), Tailwind CSS, Recharts, Lucide Icons.
- **AI Integration**: Google Gemini AI.
- **Deployment**: Docker, Docker Compose.

## Features

- **Agent Workspace**: Create and configure AI agents with custom system prompts.
- **Real-time Chat**: Interactive interface with typing indicators and persistent history.
- **Analytics Dashboard**: Live visualization of **ACTUAL** token usage and latency from Gemini API calls (no simulation).
- **Responsive Design**: Premium dark-mode UI with a modern aesthetic.

## Setup Instructions

### Prerequisites

- Docker and Docker Compose installed.
- A Google Gemini API Key.

### Running the Application

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd EthroCoreProject
   ```

2. **Configure environment variables**:
   Create a `.env` file in the root directory and add your API key:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

3. **Start the platform**:
   ```bash
   docker-compose up --build
   ```

4. **Access the UI**:
   Open your browser and navigate to `http://localhost:5173`.

### Troubleshooting

- **Docker Build Fails**: If you see "unexpected end of JSON input", it typically means a corrupted Docker layer. Run:
  ```bash
  docker system prune -a
  docker-compose build --no-cache
  ```
- **Port Conflicts**: Ensure ports 8000 (Backend) and 5173 (Frontend) are free.
- **LLM Errors**: Verify your `GEMINI_API_KEY` in `.env` is valid and has quota.

## Free Tier & Quota Limits

This project is optimized for the **Google Gemini Free Tier**.
- **Rate Limits**: The free tier has strict RPM (Requests Per Minute) limits.
- **Handling Limits**: If you hit a limit, the application handles the "429 Quota Exceeded" error gracefully.
- **Dashboard**: The analytics dashboard will report **0 tokens** for failed requests, ensuring you see accurate usage data.

### Manual Run (If Docker Fails)

If you encounter issues with Docker, you can run the application locally:

1. **Backend**:
   ```bash
   cd Backend
   pip install -r requirements.txt
   python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
   ```

2. **Frontend**:
   ```bash
   cd Frontend
   npm install
   npm run dev -- --host
   ```

3. **Verify**:
   - Backend API Docs: `http://localhost:8000/docs`
   - Application: `http://localhost:5173`


## Architecture Overview

The system follows a decoupled architecture:
- The **FastAPI Backend** handles RESTful management of agents, orchestrates LLM requests to Gemini, and manages a WebSocket stream for real-time telemetry.
- The **React Frontend** provides a modular UI, using Axios for API communication and a native WebSocket client for the performance dashboard.
- **SQLite** ensures simplicity for the prototype while maintaining data persistence for agents and chat history.

## API Documentation

- `GET /agents/`: List all configured agents.
- `GET /agents/{id}`: Retrieve details of a specific agent.
- `POST /agents/`: Create a new agent.
- `PUT /agents/{id}`: Update an existing agent's configuration.
- `DELETE /agents/{id}`: Remove an agent and its history.
- `POST /agents/{id}/chat`: Send a message to an agent and get an AI response.
- `GET /agents/{id}/history`: Retrieve chat history for an agent.
- `WS /ws/metrics`: Real-time performance data stream (Tokens, Latency, Message Count).
