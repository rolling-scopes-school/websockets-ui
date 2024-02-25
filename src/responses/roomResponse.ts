import { Room } from "../types.js";

const updateRooms = (Rooms: Room[]) => {
  const response = {
    type: 'update_room',
    data: JSON.stringify(Rooms.map((room: Room) => {
      return {
        roomId: room.id,
        roomUsers: room.users
      }
    })),
    id: 0
  }
  return JSON.stringify(response);
}

export { updateRooms };