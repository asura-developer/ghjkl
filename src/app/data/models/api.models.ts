import { ApiError } from "./api-error.models";

export class Api {

  success: boolean
  error: ApiError
  payload?: any
}
