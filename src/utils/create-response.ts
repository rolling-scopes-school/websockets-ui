import { ResponseBody } from "../models/response";

export const createResponse = (type: string, data: any): ResponseBody => {
  return {
    type,
    data: JSON.stringify(data),
    id: 0,
  };
};
