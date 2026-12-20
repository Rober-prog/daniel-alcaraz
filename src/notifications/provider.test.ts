import { describe, expect, it } from 'vitest';
import { MockNotificationProvider } from './provider';
import type { Booking } from '../domain/types';
const now = new Date('2026-12-20T08:00:00Z'),
  p = new MockNotificationProvider();
const b: Booking = {
  id: 'demo',
  staffId: 'a',
  serviceId: 'cut',
  startUtc: '2026-12-22T09:00:00Z',
  endUtc: '2026-12-22T09:45:00Z',
  customerAlias: 'Demo',
  phoneDemo: '000000000',
  status: 'confirmed',
  reminderOptIn: true,
  createdAt: now.toISOString(),
  updatedAt: now.toISOString(),
  revision: 0,
};
describe('local-only notification provider', () => {
  it('does not send a confirmation until a pending booking is confirmed', () => {
    expect(p.reconcile({ ...b, status: 'pending' }, [], now)).toEqual([]);
  });
  it('simulates confirmation and schedules 24h reminder', () => {
    const n = p.reconcile(b, [], now);
    expect(n[0].status).toBe('simulated');
    expect(n[1].scheduledAt).toBe('2026-12-21T09:00:00.000Z');
    expect(n[1].status).toBe('scheduled');
  });
  it('is idempotent without invalidating the current reminder', () => {
    const n = p.reconcile(b, [], now);
    expect(p.reconcile(b, n, now)).toEqual(n);
  });
  it('honors opt-out', () => {
    expect(p.reconcile({ ...b, reminderOptIn: false }, [], now)).toEqual([]);
  });
  it('skips reminders with less than 24h remaining', () => {
    const n = p.reconcile({ ...b, startUtc: '2026-12-20T15:00:00Z' }, [], now);
    expect(n.find((n) => n.kind === 'reminder')?.status).toBe('skipped');
  });
  it('cancels pending tasks and simulates cancellation', () => {
    const n = p.reconcile({ ...b, status: 'cancelled', revision: 1 }, p.reconcile(b, [], now), now);
    expect(n.filter((n) => n.status === 'scheduled')).toHaveLength(0);
    expect(n.at(-1)?.kind).toBe('cancellation');
  });
  it('regenerates reminder on edit and invalidates obsolete one', () => {
    const n = p.reconcile(
      { ...b, revision: 1, startUtc: '2026-12-23T09:00:00Z' },
      p.reconcile(b, [], now),
      now,
    );
    expect(n.filter((n) => n.status === 'scheduled')).toHaveLength(1);
    expect(n.filter((n) => n.status === 'skipped')).toHaveLength(1);
  });
  it('processes due jobs once without delivery claims', () => {
    const n = p.reconcile(b, [], now),
      later = new Date('2026-12-21T10:00:00Z'),
      done = p.process(n, later);
    expect(done.every((n) => n.status === 'simulated')).toBe(true);
    expect(p.process(done, later)).toEqual(done);
  });
});
