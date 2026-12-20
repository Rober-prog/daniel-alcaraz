import { config, services, staff, weeklyHours } from '../data/config';
import { addDays, dayKey, localToUtc, minuteNumber, minuteTime, weekday } from './time';
import type { Booking, Closure, Service } from './types';
export interface AvailabilityQuery {
  day: string;
  serviceId: string;
  staffId?: string;
  bookings: Booking[];
  closures: Closure[];
  now?: Date;
  excludeId?: string;
}
export interface Slot {
  startUtc: string;
  staffId: string;
}
export const overlaps = (a: number, b: number, c: number, d: number) => a < d && c < b;
export function getSlots(q: AvailabilityQuery): Slot[] {
  const now = q.now ?? new Date(),
    today = dayKey(now),
    service = services.find((s) => s.id === q.serviceId && s.active);
  if (!service || q.day < today || q.day >= addDays(today, config.horizonDays)) return [];
  const result: Slot[] = [];
  for (const person of staff.filter(
    (p) => p.active && p.serviceIds.includes(service.id) && (!q.staffId || p.id === q.staffId),
  )) {
    for (const [open, close] of weeklyHours[weekday(q.day)]) {
      for (
        let m = minuteNumber(open);
        m + service.durationMin + service.bufferMin <= minuteNumber(close);
        m += config.slotMinutes
      ) {
        const start = +localToUtc(q.day, minuteTime(m)),
          end = start + (service.durationMin + service.bufferMin) * 60000;
        if (start < +now + config.leadMinutes * 60000) continue;
        if (
          q.closures.some(
            (c) =>
              (!c.staffId || c.staffId === person.id) &&
              overlaps(start, end, +new Date(c.start), +new Date(c.end)),
          )
        )
          continue;
        if (
          q.bookings.some(
            (b) =>
              b.id !== q.excludeId &&
              b.staffId === person.id &&
              b.status !== 'cancelled' &&
              overlaps(start, end, +new Date(b.startUtc), bufferedEnd(b)),
          )
        )
          continue;
        result.push({ startUtc: new Date(start).toISOString(), staffId: person.id });
      }
    }
  }
  return result.sort(
    (a, b) => a.startUtc.localeCompare(b.startUtc) || a.staffId.localeCompare(b.staffId),
  );
}
function bufferedEnd(b: Booking) {
  return (
    +new Date(b.endUtc) + (services.find((s) => s.id === b.serviceId)?.bufferMin ?? 15) * 60000
  );
}
export function uniqueSlots(slots: Slot[]) {
  return slots.filter((s, i) => slots.findIndex((a) => a.startUtc === s.startUtc) === i);
}
export function endFor(start: string, service: Service) {
  return new Date(+new Date(start) + service.durationMin * 60000).toISOString();
}
const transitions: Record<Booking['status'], Booking['status'][]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['cancelled', 'completed', 'no_show'],
  cancelled: [],
  completed: [],
  no_show: [],
};
export const canTransition = (from: Booking['status'], to: Booking['status']) =>
  transitions[from].includes(to);
