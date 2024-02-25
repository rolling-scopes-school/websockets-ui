import WebSocket from "ws"

export interface IRequest {
  gameId: number
  type: string,
  data: RequestData & string,
  id: 0
}

export interface IResponse {
  type: string,
  data: ResponseData,
  id: 0
}

export type RequestData = Exclude<LoginData, LoginDataResponse> &
  Exclude<RoomData, UpdateRoomDataResponse | CreateGameRoomDataResponse> &
  Exclude<ShipsData, StartGameShipsDataResponse> &
  AttackGameDataRequest

export type ResponseData = Exclude<LoginData, LoginDataRequest> |
  Exclude<RoomData, AddUserToRoomDataRequest> |
  Exclude<ShipsData, AddShipsDataRequest> |
  Exclude<GameData, AttackGameDataRequest> |
  WinnerDataResponse

export type LoginData = LoginDataResponse | LoginDataRequest

export type LoginDataRequest = {
  name: string,
  password: string
}

export type LoginDataResponse = {
  name: string,
  index: number,
  error: boolean,
  errorText: string
}

export type WinnerDataResponse =
  {
    name: string,
    wins: number
  }[]

export type RoomData = AddUserToRoomDataRequest | CreateGameRoomDataResponse | UpdateRoomDataResponse


export type CreateGameRoomDataResponse = {
  idGame: number,
  idPlayer: number
}

export type AddUserToRoomDataRequest = {
  indexRoom: number
}

export type UpdateRoomDataResponse = {
  roomId: number,
  roomUsers: {
    name: string,
    index: number
  }[]
}[]

export type ShipsData = AddShipsDataRequest | StartGameShipsDataResponse

export type ShipPosition = {
  x: number,
  y: number
}

export type ShipsInfo = {
  position: ShipPosition,
  direction: boolean,
  length: number,
  type: 'small' | 'medium' | 'large' | 'huge'
}

export type AddShipsDataRequest = {
  gameId: number,
  ships: ShipsInfo[],
  indexPlayer: number
}

export type StartGameShipsDataResponse = {
  ships: ShipsInfo[],
  currentPlayerIndex: number
}

export type GameData = AttackGameDataResponse | AttackGameDataRequest | TurnGameDataResponse | FinishGameDataResponse

export type AttackGameDataRequest = {
  gameId: number,
  x: number,
  y: number,
  indexPlayer: number
}

export type GameMapShipsInfo = {
  position: {
    x: (number | string)[],
    y: (number | string)[],
  };
  direction: boolean;
  length: number;
  type: 'small' | 'medium' | 'large' | 'huge';
  status: 'killed' | '';
}

export type GameMap = {
  gameId: number,
  ships: GameMapShipsInfo[],
  indexPlayer: number,
}

export type AttackGameDataResponse = {
  position: ShipPosition,
  currentPlayer: number,
  status: 'miss' | 'killes' | 'shot'
}

export type TurnGameDataResponse = {
  currentPlayer: number
}

export type FinishGameDataResponse = {
  winPlayer: number
}

export type Room = {
  id: number
  users: {
    name: string
    index: number
  }[]
}

export type GameRoom = {
  id: number,
  clients: IdWebSocket[],
  turn: IdWebSocket,
}

export type User = {
  name: string
  password: string
  index: number
  client: IdWebSocket
}

export type Winner = {
  name: string
  wins: number
}

export interface IdWebSocket extends WebSocket {
  id: number,
  name: string,
}

export interface DataBase {
  users: User[],
  rooms: Room[],
  winners: Winner[],
  ships: AddShipsDataRequest[],
  gameMaps: GameMap[],
  gameRooms: GameRoom[],
}
