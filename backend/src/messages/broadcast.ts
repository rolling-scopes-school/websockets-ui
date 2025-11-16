import { players } from '../store/store';
import { Id } from '../types';

export const broadcast = (type: string, data: unknown): void => {
  players.values().forEach((client) => {
    if (client.isReady()) {
      client.sendMessage(type, data);
    }
  });
};

export const multicast = (
  playersId: Id[],
  type: string,
  data: unknown,
): void => {
  const inRoomPlayers = Array.from(players)
    .filter(([key]) => playersId.includes(key))
    .map(([, value]) => value);
  inRoomPlayers.forEach((client) => {
    if (client.isReady()) {
      client.sendMessage(type, data);
    }
  });
};
