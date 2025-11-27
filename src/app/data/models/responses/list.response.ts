export interface ListResponse {
  success?: boolean;
  error?: {
    code?: number;
    message?: string;
  };
  payload?: {
    data?: Array<any>
  }
}
