import asyncio
import json
from datetime import datetime
from typing import List, Dict
from fastapi import WebSocket

class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def broadcast(self, message: str):
        for connection in self.active_connections:
            await connection.send_text(message)

manager = ConnectionManager()

# Global state for metrics
metrics_state = {
    "tokens_processed": 0,
    "last_latency_ms": 0,
    "total_messages": 0
}

def update_metrics(tokens: int, latency_ms: int):
    """Update global metrics state"""
    metrics_state["tokens_processed"] = tokens # Last request tokens
    metrics_state["last_latency_ms"] = latency_ms
    metrics_state["total_messages"] += 1

async def metrics_broadcaster():
    """Broadcasts current state every 2 seconds"""
    while True:
        data = {
            "tokens_processed": metrics_state["tokens_processed"],
            "latency_ms": metrics_state["last_latency_ms"],
            "message_count": metrics_state["total_messages"],
            "timestamp": datetime.utcnow().isoformat()
        }
        await manager.broadcast(json.dumps(data))
        await asyncio.sleep(2)  # Faster broadcast for smoother UI
