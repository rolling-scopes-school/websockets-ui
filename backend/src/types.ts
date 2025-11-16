export interface RegistredUser extends UserData {
  id: Id;
  wins: number;
}

export interface UserData {
  name: string;
  password: string;
}

export interface GamePlayer {
  id: Id;
  ships?: Ship[];
  hits?: Set<string>; // "x,y"
  killedShips?: number;
}

export type Id = string | number;

export interface Ship {
  position: {
    x: number;
    y: number;
  };
  direction: boolean;
  length: number;
  type: 'small' | 'medium' | 'large' | 'huge';
}

export type ResponseType =
  | 'reg'
  | 'update_winners'
  | 'create_game'
  | 'update_room'
  | 'start_game'
  | 'turn'
  | 'attack'
  | 'finish';

export type RequestType =
  | 'reg'
  | 'create_room'
  | 'add_user_to_room'
  | 'add_ships'
  | 'attack'
  | 'randomAttack';

export interface Request {
  type: RequestType;
  data: string;
  id: 0;
}

export interface Response {
  type: ResponseType;
  data: string;
  id: 0;
}

export interface PlayerState {
  enter(): void;

  onMessage(msg: string): void;
}

export type AttackRequest = {
  gameId: Id;
  x: number;
  y: number;
  indexPlayer: Id;
};

export type AttackResponse = {
  position: {
    x: number;
    y: number;
  };
  currentPlayer: Id;
  status: AttackStatus;
};

export type FinishResponse = {
  winPlayer: Id;
};

export type AttackStatus = 'miss' | 'shot' | 'killed';

export type RandomAttackRequest = {
  gameId: Id;
  indexPlayer: Id;
};
