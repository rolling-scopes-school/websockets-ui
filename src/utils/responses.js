
export function buildEnvelope(message) {
  const { type, data } = message;

  if (typeof type !== "string") {
    throw new Error("message.type must be a string");
  }

  const payload = data === undefined ? null : data;

  return {
    type,
    data: JSON.stringify(payload),
    id: 0, 
  };
}

export function sendToSocket(socket, message) {
  const envelope = buildEnvelope(message);
  const json = JSON.stringify(envelope);
  console.log("< response:", json);
  socket.send(json);
}

export function sendError(socket, message, code = "BAD_REQUEST", id) {
  
  sendToSocket(socket, {
    type: "error",
    data: {
      code,
      message,
    },
  });
}

export function broadcastToAll(clientState, message) {
  const envelope = buildEnvelope(message);
  const json = JSON.stringify(envelope);
  console.log("< broadcast all:", json);
  for (const socket of clientState.keys()) {
    socket.send(json);
  }
}

export function broadcastToRoom(clientState, roomId, message) {
  const envelope = buildEnvelope(message);
  const json = JSON.stringify(envelope);
  console.log(`< broadcast room ${roomId}:`, json);
  for (const [socket, info] of clientState.entries()) {
    if (info.currentRoomId === roomId) {
      socket.send(json);
    }
  }
}
