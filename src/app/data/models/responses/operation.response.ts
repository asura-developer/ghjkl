export interface OperationResponse {
  success?: boolean;
  error?: {
    code?: number;
    message?: string;
  };
  payload?: {
    data?: any
  }
}