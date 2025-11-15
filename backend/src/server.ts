import { WebSocketServer } from 'ws';
import Config from './config/config';
import * as console from 'node:console';
import { ConnectedState } from './states/connectedState';
import { DisconnectedState } from './states/disconnectedState';
import { Player } from './model/player';

const wss = new WebSocketServer({ port: Config.port });
console.log('WS server listening on', Config.port);

wss.on('connection', (socket) => {
  const player = new Player(socket);
  player.setState(new ConnectedState(player));

  socket.on('message', (msg) => {
    player.onMessage(msg.toString());
  });

  socket.on('close', () => {
    player.setState(new DisconnectedState(player));
  });
  socket.on('disconnect', () => {
    player.setState(new DisconnectedState(player));
  });
});

wss.on('close', () => {
  console.log('server is disconnected');
});
