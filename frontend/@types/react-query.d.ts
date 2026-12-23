import type { ApiResponse } from '@sky-airlines/contracts';
import '@tanstack/react-query';

declare module '@tanstack/react-query' {
  interface Register {
    defaultError: ApiResponse;
  }
}
