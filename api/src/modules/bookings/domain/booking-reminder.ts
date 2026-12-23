export const REMINDER_STAGES = [
  { stage: 'H48', hoursBefore: 48 },
  { stage: 'H3', hoursBefore: 3 },
] as const;

export type ReminderStage = (typeof REMINDER_STAGES)[number]['stage'];

/** A confirmed booking's flight is due a reminder: everything the mail needs, nothing more. */
export interface DueReminder {
  reference: string;
  email: string;
  travellerName: string;
  origin: string;
  originName: string;
  destination: string;
  destinationName: string;
  departureAt: Date;
}
