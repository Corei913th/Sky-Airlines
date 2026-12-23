/**
 * The envelope every backend response (success or error) is wrapped in.
 */
export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  warning?: string;
  timestamp: string;
}
