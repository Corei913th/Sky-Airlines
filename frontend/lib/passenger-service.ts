import type {
  ApiResponse,
  CreatePassengerDto,
  PassengerProfile,
  UpdatePassengerDto,
} from '@sky-airlines/contracts';
import { PASSENGERS_ROUTES } from '@/constants/api-routes';
import { apiClient } from './api-client';
import { toApiError, unwrap } from './api-error';

/** The only place that calls `/passengers/*` directly. */
export const passengerService = {
  list() {
    return unwrap<PassengerProfile[]>(apiClient.get(PASSENGERS_ROUTES.list));
  },

  create(dto: CreatePassengerDto) {
    return unwrap<PassengerProfile>(apiClient.post(PASSENGERS_ROUTES.create, dto));
  },

  update(id: string, dto: UpdatePassengerDto) {
    return unwrap<PassengerProfile>(apiClient.patch(PASSENGERS_ROUTES.byId(id), dto));
  },

  async remove(id: string): Promise<void> {
    const response = await apiClient
      .delete<ApiResponse<void>>(PASSENGERS_ROUTES.byId(id))
      .catch((error) => {
        throw toApiError(error);
      });
    if (response.status !== 204) await unwrap(Promise.resolve(response));
  },
};
