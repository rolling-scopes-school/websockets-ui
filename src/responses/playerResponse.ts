import { IRequest, IdWebSocket } from "../types.js";
import { db } from "../db.js";

const registrate = (req: IRequest, ws: IdWebSocket): string => {
  let response;
  const requestData = JSON.parse(req.data);
  const existingUser = db.users.filter((user) => user.name === requestData.name)
  if (existingUser.length !== 0) {
    if (existingUser[0].password !== requestData.password) {
      response = {
        type: "reg",
        data: JSON.stringify({
          name: requestData.name,
          index: existingUser[0].index,
          error: true,
          errorText: 'Incorrect Password',
        }),
        id: 0
      };
    } else {
      console.log(existingUser[0]);
      existingUser[0].client.terminate();
      response = {
        type: "reg",
        data: JSON.stringify({
          name: requestData.name,
          index: existingUser[0].index,
          error: false,
          errorText: '',
        }),
        id: 0
      }
      existingUser[0].client = ws;
      ws.id = existingUser[0].index
    }
  } else if (existingUser.length === 0) {
    response = {
      type: "reg",
      data: JSON.stringify({
        name: requestData.name,
        index: db.users.length,
        error: false,
        errorText: '',
      }),
      id: 0
    }
    ws.id = JSON.parse(response.data).index
    db.users.push({
      name: requestData.name,
      password: requestData.password,
      index: db.users.length,
      client: ws
    })

  }
  return JSON.stringify(response);
}
export { registrate };