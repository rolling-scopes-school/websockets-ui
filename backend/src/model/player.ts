import WebSocket from 'ws';
import { DisconnectedState } from '../states/disconnectedState';
import { PlayerState } from '../types';
import uuid from 'node:crypto';
import * as console from "node:console";

export class Player {
  private socket;
  private state: PlayerState;
  private readonly id: string | number;

  constructor(socket: WebSocket) {
    this.socket = socket;
    this.id = uuid.randomUUID();
    this.state = new DisconnectedState(this);
  }

  setState(state: PlayerState) {
    this.state = state;
    this.state.enter?.();
  }

  getId() {
    return this.id;
  }

  onMessage(msg: string) {
    this.state.onMessage(msg);
  }

  sendMessage<T>(type: string, data: T) {
    const payload = JSON.stringify({
      type,
      data: JSON.stringify(data),
      id: 0,
    });
    console.log(`${this.getId()}  : `, payload);
    this.socket.send(payload);
  }

  isReady(): boolean {
    return this.socket.readyState === WebSocket.OPEN;
  }
}
