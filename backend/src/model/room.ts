import uuid from 'node:crypto';
import { EventEmitter } from 'node:events';
import { Game } from './game';
import { Id } from '../types';
import { deleteRoom } from '../store/rooms';
import { users } from '../store/store';

export class Room extends EventEmitter {
  indexRoom: Id;
  roomUsers;

  constructor(userId: string | number) {
    super();
    this.indexRoom = uuid.randomUUID();
    this.roomUsers = new Set<Id>();
    this.roomUsers.add(userId);
  }

  addUserToRoom(userId: string | number) {
    this.roomUsers.add(userId);
    if (this.roomUsers.size === 2) {
      const users = Array.from(this.roomUsers.values());
      const [user1, user2] = users;
      this.emit('gameCreated', this, new Game(user1!, user2!));
      deleteRoom(this.indexRoom);
    }
  }

  getRoomUsers() {
    const roomUsers: { name: string; index: Id }[] = [];
    for (const userId of this.roomUsers.values()) {
      const user = users.find((u) => u.id === userId);
      if (user) {
        roomUsers.push({
          name: user.name,
          index: user.id,
        });
      }
    }
    return roomUsers;
  }
}
