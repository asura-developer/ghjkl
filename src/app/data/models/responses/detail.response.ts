export interface DetailResponse {
  success?: boolean;
    error?: {
    code?: number;
      message?: string;
  };
  payload?: {
    data?: {}
  }
}
