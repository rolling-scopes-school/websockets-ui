import { Id, RegistredUser } from '../types';
import { Room } from '../model/room';
import { Player } from '../model/player';
import { Game } from '../model/game';

export const users: RegistredUser[] = [];
export const rooms = new Map<Id, Room>();
// export const connectedUsers = new Map<WebSocket, User>();
export const players = new Map<Id, Player>();
export const games = new Map<Id, Game>();
