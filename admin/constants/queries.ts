export const SESSION = {
  current: ['SESSION'],
} as const;

export const OVERVIEW = {
  period: (days: string) => ['OVERVIEW', days] as const,
};

export const TOTALS = {
  all: ['TOTALS'] as const,
};

export const TODO = {
  list: ['TODO'] as const,
};

export const BOOKINGS = {
  all: ['BOOKINGS'] as const,
  destinations: ['BOOKINGS', 'DESTINATIONS'] as const,
  list: (params: object) => ['BOOKINGS', 'LIST', params] as const,
  detail: (id: string) => ['BOOKINGS', 'DETAIL', id] as const,
  money: (id: string) => ['BOOKINGS', 'MONEY', id] as const,
};

export const NOTIFICATIONS = {
  all: ['NOTIFICATIONS'] as const,
  list: ['NOTIFICATIONS', 'LIST'] as const,
  choices: ['NOTIFICATIONS', 'CHOICES'] as const,
};

export const JOURNAL = {
  list: (params: object) => ['JOURNAL', 'LIST', params] as const,
};

export const REPORTS = {
  summary: (params: object) => ['REPORTS', 'SUMMARY', params] as const,
};

export const REFUNDS = {
  list: (params: object) => ['REFUNDS', 'LIST', params] as const,
};

export const PAYMENTS = {
  detail: (reference: string) => ['PAYMENTS', 'DETAIL', reference] as const,
  list: (params: object) => ['PAYMENTS', 'LIST', params] as const,
};

export const USERS = {
  all: ['USERS'] as const,
  detail: (id: string) => ['USERS', 'DETAIL', id] as const,
  list: (params: object) => ['USERS', 'LIST', params] as const,
};
