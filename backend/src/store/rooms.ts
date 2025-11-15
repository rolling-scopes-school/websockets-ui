import { rooms } from './store';
import { Room } from '../model/room';
import { Id } from '../types';
import * as console from 'node:console';

export const addPlayerToRoom = (indexRoom: Id, userId: Id) => {
  if (rooms.has(indexRoom)) {
    const room: Room = rooms.get(indexRoom)!;
    room.addUserToRoom(userId);
  }
};

export const getAvailableRooms = () => {
  console.log(
    'get Available rooms: ',
    rooms.values().filter((room: Room) => room.roomUsers.size === 1),
  );
  return Array.from(rooms.values())
    .filter((room: Room) => room.roomUsers.size === 1)
    .map((room) => {
      return {
        roomId: room.indexRoom,
        roomUsers: room.getRoomUsers(),
      };
    });
};

export const createRoom = (userId: Id) => {
  const room = new Room(userId);
  rooms.set(room.indexRoom, room);
  return room;
};

export const getRoom = (roomIndex: Id): Room | undefined => {
  return rooms.get(roomIndex);
};

export const deleteRoom = (roomIndex: Id) => {
  if (rooms.has(roomIndex)) {
    rooms.delete(roomIndex);
  }
};
