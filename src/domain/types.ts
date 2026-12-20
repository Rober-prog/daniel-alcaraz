export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'no_show';
export interface Service {
  id: string;
  labelKey: string;
  durationMin: number;
  bufferMin: number;
  active: boolean;
}
export interface Staff {
  id: string;
  displayName: 'a' | 'b';
  serviceIds: string[];
  active: boolean;
}
export interface Schedule {
  staffId: string;
  weekday: number;
  intervals: [string, string][];
}
export interface Closure {
  id: string;
  staffId?: string;
  start: string;
  end: string;
}
export interface Booking {
  id: string;
  serviceId: string;
  staffId: string;
  startUtc: string;
  endUtc: string;
  customerAlias: string;
  phoneDemo: string;
  status: BookingStatus;
  reminderOptIn: boolean;
  createdAt: string;
  updatedAt: string;
  revision: number;
}
export interface Notification {
  id: string;
  bookingId: string;
  kind: 'confirmation' | 'reminder' | 'cancellation';
  scheduledAt: string;
  status: 'scheduled' | 'simulated' | 'skipped' | 'failed';
  payloadPreview: { alias: string; startUtc: string; serviceId: string };
  idempotencyKey: string;
}
export interface DemoData {
  version: 1;
  bookings: Booking[];
  closures: Closure[];
  notifications: Notification[];
  clockOffset: number;
}
