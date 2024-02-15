interface IRequest {
  type: string,
  data: RequestData,
  id: 0
}

interface IResponse {
  type: string,
  data: ResponseData,
  id: 0
}

type RequestData = Exclude<LoginData, LoginDataResponse> |
  Exclude<RoomData, UpdateRoomDataResponse | CreateGameRoomDataResponse> |
  Exclude<ShipsData, StartGameShipsDataResponse> |
  AttackGameDataRequest

type ResponseData = Exclude<LoginDataRequest, LoginDataRequest> |
  Exclude<RoomData, CreateRoomDataRequest | AddUserToRoomDataRequest> |
  Exclude<ShipsData, AddShipsDataRequest> |
  Exclude<GameData, AttackGameDataRequest> |
  WinnerDataResponse

type LoginData = LoginDataResponse | LoginDataRequest

type LoginDataRequest = {
  name: string,
  password: string
}

type LoginDataResponse = {
  name: string,
  index: number,
  error: boolean,
  errorText: string
}

type WinnerDataResponse =
  {
    name: string,
    wins: number
  }[]

type RoomData = CreateRoomDataRequest | AddUserToRoomDataRequest | CreateGameRoomDataResponse | UpdateRoomDataResponse

type CreateRoomDataRequest = ''

type CreateGameRoomDataResponse = {
  idGame: number,
  idPlayer: number
}

type AddUserToRoomDataRequest = {
  indexRoom: number
}

type UpdateRoomDataResponse = [
  {
    roodId: number,
    roomUsers: {
      name: string,
      index: number
    }[]
  }
]

type ShipsData = AddShipsDataRequest | StartGameShipsDataResponse

type ShipPosition = {
  x: number,
  y: number
}

type ShipsInfo = {
  position: ShipPosition,
  direction: boolean,
  length: number,
  type: 'small' | 'medium' | 'large' | 'huge'
}

type AddShipsDataRequest = {
  gameId: number,
  ships: ShipsInfo[],
  indexPlayer: number
}

type StartGameShipsDataResponse = {
  ships: ShipsInfo[],
  currentPlayerIndex: number
}

type GameData = AttackGameDataResponse | AttackGameDataRequest | TurnGameDataResponse | FinishGameDataResponse

type AttackGameDataResponse = {
  gameId: number,
  x: number,
  y: number,
  indexPlayer: number
}

type AttackGameDataRequest = {
  position: ShipPosition,
  currentPlayer: number,
  status: 'miss' | 'killes' | 'shot'
}

type TurnGameDataResponse = {
  currentPlayer: number
}

type FinishGameDataResponse = {
  winPlayer: number
}
