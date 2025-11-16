import db from "../database/db";
import { PlayerCreate, RequestBody } from "../models/entities";
import { ResponseBody } from "../models/response";
import { USERNAME_ERROR, INVALID_PASSWORD } from "../constant/errors";

export const registrationUser = async (
  parsedBody: RequestBody,
  index: number
) => {
  const { name, password }: Omit<PlayerCreate, "index" | "active"> =
    await JSON.parse(parsedBody.data);
  let error = false,
    errorText = "";
  try {
    const player = db.getPlayerByName(name);
    if (!player) {
      db.addPlayer({ name, password, index, isBot: false });
    } else {
      if (player.active) {
        throw Error(USERNAME_ERROR);
      }
      if (player.password !== password) {
        throw Error(INVALID_PASSWORD);
      }
      db.toggleActivePlayer(player.index, true);
      db.updatePlayerIndex(name, index);
    }
  } catch (e) {
    if (e instanceof Error) {
      error = true;
      errorText = e.message;
    }
  }
  const res: ResponseBody = {
    type: "reg",
    data: JSON.stringify({ name, index, error, errorText }),
    id: 0,
  };
  return res;
};
