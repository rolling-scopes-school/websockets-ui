export function sendToSocket(socket, message) {
    const json = JSON.stringify(message);
    console.log("< response:", json);
    socket.send(json);
}

export function sendError(socket, message, code = "BAD_REQUEST") {
    sendToSocket(socket, {
        type: "error",
        code,
        message,
    });
}

export function broadcastToAll(clientState, message) {
    const json = JSON.stringify(message);
    console.log("< broadcast all:", json);
    for (const socket of clientState.keys()) {
        socket.send(json);
    }
}

export function broadcastToRoom(clientState, roomId, message) {
  const json = JSON.stringify(message);
  console.log(`< broadcast room ${roomId}:`, json);
  for (const [socket, info] of clientState.entries()) {
    if (info.currentRoomId === roomId) {
      socket.send(json);
    }
  }
}