import type {
  AdminBookingDetail,
  AdminBookingMoney,
  ConfirmCancellationDto,
  RecordRefundDto,
  AdminBookingRow,
  AdminDestination,
  AdminOverview,
  AdminTotals,
  AdminPage,
  AdminPaymentRow,
  AdminPaymentDetail,
  AdminRefundRow,
  AdminNotifications,
  NotificationChoices,
  AdminAuditEntry,
  AdminReport,
  AdminReportQuery,
  AdminTodo,
  AdminUser,
  AdminUserDetail,
  ApiResponse,
  HandleTodoDto,
  User,
  UserRole,
} from '@sky-airlines/contracts';
import { apiClient } from './api-client';

const get = async <T>(url: string, params?: object): Promise<T> =>
  (await apiClient.get<ApiResponse<T>>(url, { params })).data.data as T;

const id = encodeURIComponent;

export const adminApi = {
  me: () => get<User>('/auth/me'),
  overview: (days: string) => get<AdminOverview>('/admin/overview', { days }),
  totals: () => get<AdminTotals>('/admin/overview/totals'),
  todo: () => get<AdminTodo[]>('/admin/todo'),
  recheck: (bookingId: string) => apiClient.post(`/admin/todo/${id(bookingId)}/recheck`),
  handle: (bookingId: string, dto: HandleTodoDto) =>
    apiClient.post(`/admin/todo/${id(bookingId)}/handle`, dto),
  bookings: (params: {
    page: number;
    perPage?: number;
    sort?: string;
    q?: string;
    status?: string;
    from?: string;
    to?: string;
    destination?: string;
    customerId?: string;
  }) => get<AdminPage<AdminBookingRow>>('/admin/bookings', params),
  destinations: () => get<AdminDestination[]>('/admin/bookings/destinations'),
  booking: (bookingId: string) => get<AdminBookingDetail>(`/admin/bookings/${id(bookingId)}`),
  bookingMoney: (bookingId: string) =>
    get<AdminBookingMoney>(`/admin/bookings/${id(bookingId)}/money`),
  quoteCancellation: (bookingId: string) =>
    apiClient.post(`/admin/bookings/${id(bookingId)}/cancellation/quote`),
  confirmCancellation: (bookingId: string, dto: ConfirmCancellationDto) =>
    apiClient.post(`/admin/bookings/${id(bookingId)}/cancellation/confirm`, dto),
  recordRefund: (bookingId: string, dto: RecordRefundDto) =>
    apiClient.post(`/admin/bookings/${id(bookingId)}/refunds`, dto),
  ticket: async (bookingId: string) =>
    (
      await apiClient.get<Blob>(`/admin/bookings/${id(bookingId)}/ticket.pdf`, {
        responseType: 'blob',
      })
    ).data,
  payments: (params: {
    page: number;
    perPage?: number;
    sort?: string;
    q?: string;
    status?: string;
    method?: string;
    mismatch?: boolean;
    customerId?: string;
  }) => get<AdminPage<AdminPaymentRow>>('/admin/payments', params),
  refunds: (params: { page: number; perPage?: number; q?: string }) =>
    get<AdminPage<AdminRefundRow>>('/admin/refunds', params),
  report: (params: AdminReportQuery) => get<AdminReport>('/admin/reports', params),
  reportFile: async (params: AdminReportQuery) =>
    (await apiClient.get<Blob>('/admin/reports/export.csv', { params, responseType: 'blob' })).data,
  journal: (params: { page: number; perPage?: number; q?: string; bookingId?: string }) =>
    get<AdminPage<AdminAuditEntry>>('/admin/journal', params),
  notifications: () => get<AdminNotifications>('/admin/notifications'),
  notificationsSeen: async () => void (await apiClient.post('/admin/notifications/seen')),
  notificationChoices: () => get<NotificationChoices>('/admin/notifications/choices'),
  chooseNotifications: async (choices: NotificationChoices) =>
    void (await apiClient.put('/admin/notifications/choices', choices)),
  payment: (reference: string) => get<AdminPaymentDetail>(`/admin/payments/${id(reference)}`),
  users: (params: { page: number; perPage?: number; sort?: string; q?: string }) =>
    get<AdminPage<AdminUser>>('/admin/users', params),
  user: (userId: string) => get<AdminUserDetail>(`/admin/users/${id(userId)}`),
  setActive: (userId: string, active: boolean) =>
    apiClient.patch(`/admin/users/${id(userId)}/active`, { active }),
  setRole: (userId: string, role: UserRole) =>
    apiClient.patch(`/admin/users/${id(userId)}/role`, { role }),
};
