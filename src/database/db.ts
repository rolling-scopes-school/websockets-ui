import { Player, Room, Winner, ActiveGame } from "../models/entities";
import { EXIST_USER_ERROR } from "../constant/errors";

class Database {
  players: Player[] = [];
  rooms: Room[] = [];
  winners: Winner[] = [];
  activeGames: ActiveGame[] = [];

  getPlayerByName(name: string): Player | null {
    const player = this.players.find((player) => player.name === name);
    return null;
  }

  getPlayerById(id: number): Player | null {
    const player = this.players.find((player) => player.index === id);
    return player ?? null;
  }

  addPlayer(player: Omit<Player, "active">) {
    this.players.push({ ...player, active: true });
  }

  toggleActivePlayer(index: number, state: boolean) {
    const player = this.players.find((player) => player.index === index);
    if (!player) throw Error(EXIST_USER_ERROR);
    player.active = state;
  }

  updatePlayerIndex(name: string, index: number) {
    const indexOfPlayerToUpdate = this.players.findIndex(
      (player) => player.name === name
    );
    this.players[indexOfPlayerToUpdate].index = index;
  }

  //rooms

  createRoom(room: Room) {
    this.rooms = this.rooms.concat(room);
  }
}

const db = new Database();
export default db;
