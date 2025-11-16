import db from "../database/db";
import { PlayerResponse, Room } from "../models/entities";
import { ResponseBody } from "../models/response";
import { EXIST_USER_ERROR } from "../constant/errors";
import { RequestType } from "../models/request";
import { Message } from "./message";

import { wsServer } from "../../index";

export async function createRoom(id: number) {
  const player = db.getPlayerById(id);

  let error = false,
    errorText = "";
  try {
    if (!player) {
      throw Error(EXIST_USER_ERROR);
    }

    const room: Room = {
      roomId: id,
      roomUsers: [player],
    };

    db.createRoom(room);
    console.log(`Room ${id} created by player ${player.name}`);
    broadcastRooms();
  } catch (e) {
    if (e instanceof Error) {
      error = true;
      errorText = e.message;
    }
  }
}

export function broadcastRooms() {
  const rooms = db.rooms;

  const availableRooms = Array.from(rooms.values())
    .filter((room) => room.roomUsers.length === 1)
    .map((room) => ({
      roomId: room.roomId,
      roomUsers: room.roomUsers.map((player: PlayerResponse) => ({
        name: player.name,
        index: player.index,
      })),
    }));

  const message = {
    type: "update_room",
    data: availableRooms,
    id: 0,
  };

  broadcastToAll(message);
}

function broadcastToAll(message: Message) {
  const messageString = JSON.stringify({
    type: message.type,
    data: JSON.stringify(message.data),
    id: message.id,
  });

  console.log("Broadcasting message:", messageString);

  wsServer.clients.forEach((client) => {
    if (client.readyState === client.OPEN) {
      client.send(messageString);
    }
  });
}

// function joinRoom(player: Player, roomId: string) {
//   const room = rooms.get(Number(roomId));

//   if (!room) {
//     console.log(`Room ${roomId} not found`);
//     return;
//   }

//   if (room.players.length >= 2) {
//     console.log(`Room ${roomId} is full`);
//     return;
//   }

//   room.players.push(player);
//   console.log(`Player ${player.name} joined room ${roomId}`);

//   if (room.players.length === 2) {
//     createGame(room);
//   }

//   broadcastRooms();
// }

// function createGame(room: Room) {
//   const gameId = gameIdCounter++;
//   room.gameId = gameId;

//   room.players.forEach((player: Player) => {
//     const response = {
//       type: "create_game",
//       data: JSON.stringify({
//         idGame: gameId,
//         idPlayer: player.index,
//       }),
//       id: 0,
//     };
//     player.ws.send(JSON.stringify(response));
//   });

//   console.log(`Game ${gameId} created for room ${room.roomId}`);
// }
