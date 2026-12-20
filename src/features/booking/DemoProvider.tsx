import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import { LocalBookingRepository } from '../../repositories/bookingRepository';
import { MockNotificationProvider } from '../../notifications/provider';
import { canTransition, endFor, getSlots, overlaps } from '../../domain/availability';
import { dayKey } from '../../domain/time';
import { services } from '../../data/config';
import type { Booking, BookingStatus, Closure, DemoData } from '../../domain/types';
export type BookingInput = Pick<
  Booking,
  'serviceId' | 'startUtc' | 'customerAlias' | 'phoneDemo' | 'reminderOptIn'
> & { staffId?: string };
let storage: Storage | undefined;
try {
  storage = window.localStorage;
} catch {
  /* In-memory fallback */
}
const repo = new LocalBookingRepository(storage),
  notifier = new MockNotificationProvider();
type DemoContext = {
  data: DemoData;
  warning: boolean;
  reserve: (input: BookingInput, id?: string) => Booking | null;
  transition: (id: string, status: BookingStatus) => void;
  block: (closure: Omit<Closure, 'id'>) => boolean;
  unblock: (id: string) => void;
  process: (advance?: number, reset?: boolean) => void;
  reset: () => void;
};
const Context = createContext<DemoContext | null>(null);
export function DemoProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<DemoData>(() => repo.load()),
    [warning, setWarning] = useState(repo.warning);
  function commit(value: DemoData) {
    repo.save(value);
    setWarning(repo.warning);
    setData(value);
  }
  function latest() {
    return repo.load();
  }
  function reserve(input: BookingInput, id?: string): Booking | null {
    const now = new Date(),
      fresh = latest(),
      old = fresh.bookings.find((b) => b.id === id);
    if (id && (!old || !['pending', 'confirmed'].includes(old.status))) return null;
    if (
      !/^Demo(?:\b|\s)/i.test(input.customerAlias) ||
      input.customerAlias.length > 40 ||
      input.phoneDemo !== '000000000'
    )
      return null;
    const slot = getSlots({
      day: dayKey(input.startUtc),
      serviceId: input.serviceId,
      staffId: input.staffId,
      bookings: fresh.bookings,
      closures: fresh.closures,
      excludeId: id,
      now,
    }).find((s) => s.startUtc === input.startUtc);
    const service = services.find((s) => s.id === input.serviceId);
    if (!slot || !service) return null;
    const b: Booking = {
      ...input,
      staffId: slot.staffId,
      id: id ?? crypto.randomUUID(),
      endUtc: endFor(input.startUtc, service),
      status: old?.status ?? 'confirmed',
      createdAt: old?.createdAt ?? now.toISOString(),
      updatedAt: now.toISOString(),
      revision: old ? old.revision + 1 : 0,
    };
    const next = {
      ...fresh,
      bookings: old ? fresh.bookings.map((v) => (v.id === b.id ? b : v)) : [...fresh.bookings, b],
      notifications: notifier.reconcile(b, fresh.notifications, now),
    };
    commit(next);
    return b;
  }
  function transition(id: string, status: BookingStatus) {
    const fresh = latest(),
      b = fresh.bookings.find((b) => b.id === id);
    if (!b || !canTransition(b.status, status)) return;
    const updated = { ...b, status, revision: b.revision + 1, updatedAt: new Date().toISOString() };
    let notifications = fresh.notifications;
    if (status === 'cancelled' || status === 'confirmed')
      notifications = notifier.reconcile(updated, notifications, new Date());
    if (status === 'completed' || status === 'no_show')
      notifications = notifications.map((n) =>
        n.bookingId === id && n.status === 'scheduled' ? { ...n, status: 'skipped' as const } : n,
      );
    commit({
      ...fresh,
      bookings: fresh.bookings.map((v) => (v.id === id ? updated : v)),
      notifications,
    });
  }
  function block(closure: Omit<Closure, 'id'>) {
    const fresh = latest(),
      start = +new Date(closure.start),
      end = +new Date(closure.end);
    if (!Number.isFinite(start) || !Number.isFinite(end) || start >= end || start < Date.now())
      return false;
    if (
      fresh.closures.some(
        (c) =>
          (!closure.staffId || !c.staffId || closure.staffId === c.staffId) &&
          overlaps(start, end, +new Date(c.start), +new Date(c.end)),
      )
    )
      return false;
    if (
      fresh.bookings.some(
        (b) =>
          (!closure.staffId || b.staffId === closure.staffId) &&
          b.status !== 'cancelled' &&
          overlaps(
            start,
            end,
            +new Date(b.startUtc),
            +new Date(b.endUtc) +
              (services.find((s) => s.id === b.serviceId)?.bufferMin ?? 15) * 60000,
          ),
      )
    )
      return false;
    commit({ ...fresh, closures: [...fresh.closures, { ...closure, id: crypto.randomUUID() }] });
    return true;
  }
  function process(advance = 0, reset = false) {
    const fresh = latest(),
      clockOffset = reset ? 0 : fresh.clockOffset + advance;
    commit({
      ...fresh,
      clockOffset,
      notifications: notifier.process(fresh.notifications, new Date(Date.now() + clockOffset)),
    });
  }
  return (
    <Context.Provider
      value={{
        data,
        warning,
        reserve,
        transition,
        block,
        unblock: (id) => {
          const fresh = latest();
          commit({ ...fresh, closures: fresh.closures.filter((c) => c.id !== id) });
        },
        process,
        reset: () => commit(repo.reset()),
      }}
    >
      {children}
    </Context.Provider>
  );
}
// eslint-disable-next-line react-refresh/only-export-components
export function useDemo() {
  const context = useContext(Context);
  if (!context) throw new Error('DemoProvider missing');
  return context;
}
