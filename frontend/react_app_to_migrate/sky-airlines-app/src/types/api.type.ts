

export type Response<T = null> = {
  count?: number;
  data: T | null;
  message: string;
  success: boolean;
};

export interface DataPagination<T = unknown> {
  total: number;
  data: T[];
}

export type SessionResponse = {
  access_token: string | null;
  refresh_token: string | null;
  expires_at: number | null;
};


