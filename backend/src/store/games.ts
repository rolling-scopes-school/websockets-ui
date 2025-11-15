import { games } from './store';
import { Game } from '../model/game';
import { Id } from '../types';

export const addGame = (game: Game) => {
  if (!games.has(game.idGame)) {
    games.set(game.idGame, game);
  }
};

export const findGame = (idGame: Id): Game | undefined => {
  return games.get(idGame);
};
