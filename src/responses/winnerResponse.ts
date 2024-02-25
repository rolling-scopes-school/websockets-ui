import { Winner } from "../types.js";

const updateWinners = (arr: Winner[]) => {
  const response = {
    type: 'update_winners',
    data: JSON.stringify(arr),
    id: 0
  }
  return JSON.stringify(response);
}

export { updateWinners };