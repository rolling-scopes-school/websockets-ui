import { Player } from '../model/player';
import { Id, Request } from '../types';
import { broadcast } from '../messages/broadcast';
import { getWinners } from '../store/users';
import {
  addPlayerToRoom,
  createRoom,
  getAvailableRooms,
  getRoom,
} from '../store/rooms';
import { Game } from '../model/game';
import { InRoomState } from './inRoomState';
import { addGame } from '../store/games';
import * as console from 'node:console';

type GameResponse = {
  idGame: Id;
  idPlayer: Id;
};

export class RegisteredState {
  private player: Player;

  constructor(player: Player) {
    this.player = player;
  }

  enter() {
    console.log('User is authorized');
    broadcast('update_winners', getWinners());
  }

  onMessage(msg: string) {
    const request: Request = JSON.parse(msg);

    if (request.type === 'create_room') {
      const room = createRoom(this.player.getId());
      console.log(room);
      room.on('gameCreated', (_room, game: Game) => {
        this.#emitGameCreated(game);
      });
      broadcast('update_room', getAvailableRooms());
    }
    if (request.type === 'add_user_to_room') {
      const { indexRoom } = JSON.parse(request.data);
      const room = getRoom(indexRoom);
      if (!room) {
        return;
      }
      room.on('gameCreated', (_room, game: Game) => {
        this.#emitGameCreated(game);
      });
      addPlayerToRoom(indexRoom, this.player.getId());
      broadcast('update_room', getAvailableRooms());
    }
  }

  #emitGameCreated(game: Game) {
    this.player.sendMessage<GameResponse>('create_game', {
      idGame: game.idGame,
      idPlayer: this.player.getId(),
    });
    addGame(game);
    this.player.setState(new InRoomState(this.player));
  }
}
