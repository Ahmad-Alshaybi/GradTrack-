const WS_URL = process.env.NEXT_PUBLIC_WS_URL || "ws://localhost/ws";

export function createNotificationSocket(token, onMessage) {
  const url = `${WS_URL}/notifications?token=${token}`;
  const ws = new WebSocket(url);

  ws.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      onMessage(data);
    } catch {}
  };

  ws.onerror = () => {};

  return ws;
}

export function createChatSocket(projectId, token, onMessage) {
  const url = `${WS_URL}/projects/${projectId}?token=${token}`;
  const ws = new WebSocket(url);

  ws.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      onMessage(data);
    } catch {}
  };

  ws.onerror = () => {};

  return ws;
}
