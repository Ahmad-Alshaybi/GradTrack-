from fastapi import WebSocket
from typing import Dict, List, Set
import json


class ConnectionManager:
    def __init__(self):
        # user_id -> list of websocket connections
        self.user_connections: Dict[int, List[WebSocket]] = {}
        # project_id -> set of user_ids in chat
        self.project_rooms: Dict[int, Set[int]] = {}

    async def connect(self, websocket: WebSocket, user_id: int):
        await websocket.accept()
        if user_id not in self.user_connections:
            self.user_connections[user_id] = []
        self.user_connections[user_id].append(websocket)

    def disconnect(self, websocket: WebSocket, user_id: int):
        if user_id in self.user_connections:
            try:
                self.user_connections[user_id].remove(websocket)
            except ValueError:
                pass
            if not self.user_connections[user_id]:
                del self.user_connections[user_id]

    def join_project_room(self, user_id: int, project_id: int):
        if project_id not in self.project_rooms:
            self.project_rooms[project_id] = set()
        self.project_rooms[project_id].add(user_id)

    def leave_project_room(self, user_id: int, project_id: int):
        if project_id in self.project_rooms:
            self.project_rooms[project_id].discard(user_id)

    async def send_to_user(self, user_id: int, data: dict):
        connections = self.user_connections.get(user_id, [])
        dead = []
        for ws in connections:
            try:
                await ws.send_text(json.dumps(data, ensure_ascii=False))
            except Exception:
                dead.append(ws)
        for ws in dead:
            self.disconnect(ws, user_id)

    async def broadcast_to_project(self, project_id: int, data: dict, exclude_user_id: int = None):
        user_ids = self.project_rooms.get(project_id, set())
        for uid in user_ids:
            if uid != exclude_user_id:
                await self.send_to_user(uid, data)

    async def send_notification(self, user_id: int, notification: dict):
        await self.send_to_user(user_id, {
            "type": "notification",
            "data": notification,
        })


manager = ConnectionManager()
