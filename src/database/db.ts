import { Player, Room, Winner, ActiveGame } from "../models/entities";

class Database {
  players: Player[] = [];
  rooms: Room[] = [];
  winners: Winner[] = [];
  activeGames: ActiveGame[] = [];
}

const db = new Database();
export default db;
