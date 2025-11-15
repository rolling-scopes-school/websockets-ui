import { players } from '../store/store';
import * as console from 'node:console';

export const broadcast = (type: string, data: unknown): void => {
  console.log('players: ', players);
  players.values().forEach((client) => {
    if (client.isReady()) {
      client.sendMessage(type, data);
    }
  });
};
