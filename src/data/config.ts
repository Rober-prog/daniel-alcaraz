import type { Service, Staff } from '../domain/types';
export const config = {
  demo: true,
  requestedDemoMode: import.meta.env.VITE_DEMO_MODE ?? 'true',
  timezone: 'Europe/Madrid',
  horizonDays: 30,
  leadMinutes: 120,
  slotMinutes: 15,
  storageKey: 'da-demo-v1',
} as const;
export const services: Service[] = [
  { id: 'cut', labelKey: 'cut', durationMin: 45, bufferMin: 15, active: true },
  { id: 'color', labelKey: 'color', durationMin: 90, bufferMin: 15, active: true },
  { id: 'balayage', labelKey: 'balayage', durationMin: 150, bufferMin: 15, active: true },
  { id: 'care', labelKey: 'care', durationMin: 45, bufferMin: 15, active: true },
  { id: 'curls', labelKey: 'curls', durationMin: 60, bufferMin: 15, active: true },
  { id: 'style', labelKey: 'style', durationMin: 60, bufferMin: 15, active: true },
];
export const staff: Staff[] = ['a', 'b'].map((id) => ({
  id,
  displayName: id as 'a' | 'b',
  serviceIds: services.map((s) => s.id),
  active: true,
}));
export const weeklyHours: Record<number, [string, string][]> = {
  0: [],
  1: [],
  2: [
    ['09:00', '13:00'],
    ['15:00', '20:00'],
  ],
  3: [
    ['09:00', '13:00'],
    ['15:00', '20:00'],
  ],
  4: [['09:00', '20:00']],
  5: [['09:00', '20:00']],
  6: [['09:00', '14:00']],
};
