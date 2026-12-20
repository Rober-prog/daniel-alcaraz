import { describe, expect, it } from 'vitest';
import { getSlots, canTransition, overlaps } from './availability';
import { localToUtc, timeKey, addDays, dayKey } from './time';
import type { Booking } from './types';
const now = new Date('2026-12-21T06:00:00Z');
const q = { day: '2026-12-22', serviceId: 'cut', bookings: [], closures: [], now };
const booking: Booking = {
  id: 'test',
  serviceId: 'cut',
  staffId: 'a',
  startUtc: localToUtc('2026-12-22', '10:00').toISOString(),
  endUtc: localToUtc('2026-12-22', '10:45').toISOString(),
  status: 'confirmed',
  customerAlias: 'Demo',
  phoneDemo: '000000000',
  reminderOptIn: true,
  createdAt: now.toISOString(),
  updatedAt: now.toISOString(),
  revision: 0,
};
describe('Madrid booking availability', () => {
  it('closes on Monday and Sunday', () => {
    expect(getSlots({ ...q, day: '2026-12-21' })).toEqual([]);
    expect(getSlots({ ...q, day: '2026-12-27' })).toEqual([]);
  });
  it('respects split shifts and includes buffer before closure', () => {
    const times = getSlots(q).map((s) => timeKey(s.startUtc));
    expect(times).toContain('12:00');
    expect(times).not.toContain('12:15');
    expect(times).not.toContain('13:00');
    expect(times).not.toContain('14:45');
    expect(times).toContain('15:00');
    expect(times).not.toContain('19:15');
  });
  it('rejects long appointments exceeding closure', () => {
    const times = getSlots({ ...q, serviceId: 'balayage' }).map((s) => timeKey(s.startUtc));
    expect(times).toContain('10:15');
    expect(times).not.toContain('10:30');
    expect(times).toContain('17:15');
    expect(times).not.toContain('17:30');
  });
  it('blocks overlap, includes existing buffer, allows adjacent half-open intervals', () => {
    const slots = getSlots({ ...q, staffId: 'a', bookings: [booking] }).map((s) =>
      timeKey(s.startUtc),
    );
    expect(slots).not.toContain('09:15');
    expect(slots).not.toContain('10:45');
    expect(slots).toContain('09:00');
    expect(slots).toContain('11:00');
    expect(overlaps(1, 2, 2, 3)).toBe(false);
  });
  it('keeps other professional available', () => {
    expect(
      getSlots({ ...q, staffId: 'b', bookings: [booking] }).some(
        (s) => timeKey(s.startUtc) === '10:00',
      ),
    ).toBe(true);
  });
  it('cancellation frees availability', () => {
    expect(
      getSlots({ ...q, staffId: 'a', bookings: [{ ...booking, status: 'cancelled' }] }).some(
        (s) => timeKey(s.startUtc) === '10:00',
      ),
    ).toBe(true);
  });
  it('rescheduling excludes original but revalidates other bookings', () => {
    expect(
      getSlots({ ...q, staffId: 'a', bookings: [booking], excludeId: 'test' }).some(
        (s) => s.startUtc === booking.startUtc,
      ),
    ).toBe(true);
    expect(
      getSlots({
        ...q,
        staffId: 'a',
        bookings: [booking, { ...booking, id: 'other' }],
        excludeId: 'test',
      }).some((s) => s.startUtc === booking.startUtc),
    ).toBe(false);
  });
  it('blocks both staff on a global closure', () => {
    expect(
      getSlots({
        ...q,
        closures: [
          {
            id: 'close',
            start: localToUtc(q.day, '09:00').toISOString(),
            end: localToUtc(q.day, '13:00').toISOString(),
          },
        ],
      }).every((s) => timeKey(s.startUtc) >= '15:00'),
    ).toBe(true);
  });
  it('blocks only selected staff', () => {
    const slots = getSlots({
      ...q,
      closures: [
        {
          id: 'close',
          staffId: 'a',
          start: localToUtc(q.day, '09:00').toISOString(),
          end: localToUtc(q.day, '20:00').toISOString(),
        },
      ],
    });
    expect(slots.length).toBeGreaterThan(0);
    expect(slots.every((s) => s.staffId === 'b')).toBe(true);
  });
  it('rejects past dates, lead time and dates beyond the horizon', () => {
    expect(getSlots({ ...q, day: '2026-12-20' })).toEqual([]);
    expect(getSlots({ ...q, day: addDays(dayKey(now), 30) })).toEqual([]);
    const slots = getSlots({ ...q, now: localToUtc(q.day, '10:10') });
    expect(timeKey(slots[0].startUtc)).toBe('15:00');
  });
  it('handles Madrid summer and winter offsets, independent of host timezone', () => {
    expect(localToUtc('2026-03-27', '09:00').toISOString()).toBe('2026-03-27T08:00:00.000Z');
    expect(localToUtc('2026-03-31', '09:00').toISOString()).toBe('2026-03-31T07:00:00.000Z');
    expect(localToUtc('2026-10-23', '09:00').toISOString()).toBe('2026-10-23T07:00:00.000Z');
    expect(localToUtc('2026-10-27', '09:00').toISOString()).toBe('2026-10-27T08:00:00.000Z');
  });
  it('creates valid slots across both clock changes', () => {
    for (const [day, before] of [
      ['2026-03-31', '2026-03-28T07:00:00Z'],
      ['2026-10-27', '2026-10-24T07:00:00Z'],
    ]) {
      expect(timeKey(getSlots({ ...q, day, now: new Date(before) })[0].startUtc)).toBe('09:00');
    }
  });
  it('enforces valid lifecycle transitions', () => {
    expect(canTransition('confirmed', 'completed')).toBe(true);
    expect(canTransition('cancelled', 'confirmed')).toBe(false);
    expect(canTransition('completed', 'cancelled')).toBe(false);
    expect(canTransition('pending', 'no_show')).toBe(false);
  });
});
