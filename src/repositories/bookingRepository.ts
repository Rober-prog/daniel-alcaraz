import type { DemoData, BookingStatus } from '../domain/types';
import { config, services } from '../data/config';
import { addDays, dayKey } from '../domain/time';
import { endFor, getSlots } from '../domain/availability';
import { MockNotificationProvider } from '../notifications/provider';
export interface BookingRepository {
  load(): DemoData;
  save(data: DemoData): boolean;
  reset(): DemoData;
  warning: boolean;
}
export function emptyData(): DemoData {
  return { version: 1, bookings: [], closures: [], notifications: [], clockOffset: 0 };
}
export function seedData(now = new Date()): DemoData {
  const data = emptyData(),
    provider = new MockNotificationProvider();
  for (let i = 0; i < 4; i++) {
    const service = services[i % services.length];
    for (let d = 0; d < 7; d++) {
      const slots = getSlots({
        day: addDays(dayKey(now), d),
        serviceId: service.id,
        bookings: data.bookings,
        closures: [],
        now,
      });
      const slot = slots[Math.min(i * 3, slots.length - 1)];
      if (!slot) continue;
      const b = {
        id: crypto.randomUUID(),
        serviceId: service.id,
        staffId: slot.staffId,
        startUtc: slot.startUtc,
        endUtc: endFor(slot.startUtc, service),
        customerAlias: `Demo ${String(i + 1).padStart(2, '0')}`,
        phoneDemo: '000000000',
        status: (i === 3 ? 'pending' : 'confirmed') as BookingStatus,
        reminderOptIn: i !== 2,
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
        revision: 0,
      };
      data.bookings.push(b);
      data.notifications = provider.reconcile(b, data.notifications, now);
      break;
    }
  }
  return data;
}
export class LocalBookingRepository implements BookingRepository {
  warning = false;
  private memory: DemoData | undefined;
  private memoryOnly = false;
  constructor(private storage: Pick<Storage, 'getItem' | 'setItem'> | undefined) {}
  load(): DemoData {
    if (this.memoryOnly) return this.memory ?? (this.memory = emptyData());
    try {
      if (!this.storage) throw new Error('Storage unavailable');
      const raw = this.storage.getItem(config.storageKey);
      if (raw) {
        const value = JSON.parse(raw);
        if (!validData(value)) throw new Error('Invalid demo data');
        this.memory = value;
        return value;
      }
    } catch {
      this.warning = true;
      this.memoryOnly = true;
      return this.memory ?? (this.memory = emptyData());
    }
    const data = seedData();
    this.save(data);
    return data;
  }
  save(data: DemoData) {
    this.memory = data;
    try {
      if (!this.storage) throw new Error('Storage unavailable');
      this.storage.setItem(config.storageKey, JSON.stringify(data));
      this.memoryOnly = false;
      this.warning = false;
      return true;
    } catch {
      this.warning = true;
      this.memoryOnly = true;
      return false;
    }
  }
  reset() {
    const data = seedData();
    this.warning = false;
    this.save(data);
    return data;
  }
}
function validData(v: unknown): v is DemoData {
  if (!v || typeof v !== 'object') return false;
  const d = v as DemoData;
  return (
    d.version === 1 &&
    Number.isFinite(d.clockOffset) &&
    Array.isArray(d.bookings) &&
    Array.isArray(d.closures) &&
    Array.isArray(d.notifications) &&
    d.bookings.every(
      (b) =>
        typeof b.id === 'string' &&
        services.some((s) => s.id === b.serviceId) &&
        ['a', 'b'].includes(b.staffId) &&
        Number.isFinite(Date.parse(b.startUtc)) &&
        Number.isFinite(Date.parse(b.endUtc)) &&
        typeof b.customerAlias === 'string' &&
        /^Demo(?:\b|\s)/i.test(b.customerAlias) &&
        b.phoneDemo === '000000000' &&
        typeof b.reminderOptIn === 'boolean' &&
        Date.parse(b.endUtc) > Date.parse(b.startUtc) &&
        ['pending', 'confirmed', 'cancelled', 'completed', 'no_show'].includes(b.status) &&
        Number.isInteger(b.revision),
    ) &&
    d.closures.every(
      (c) =>
        typeof c.id === 'string' &&
        Number.isFinite(Date.parse(c.start)) &&
        Number.isFinite(Date.parse(c.end)) &&
        Date.parse(c.end) > Date.parse(c.start) &&
        (!c.staffId || ['a', 'b'].includes(c.staffId)),
    ) &&
    d.notifications.every(
      (n) =>
        typeof n.id === 'string' &&
        typeof n.bookingId === 'string' &&
        typeof n.idempotencyKey === 'string' &&
        ['confirmation', 'reminder', 'cancellation'].includes(n.kind) &&
        ['scheduled', 'simulated', 'skipped', 'failed'].includes(n.status) &&
        typeof n.payloadPreview?.alias === 'string' &&
        Number.isFinite(Date.parse(n.payloadPreview.startUtc)) &&
        services.some((s) => s.id === n.payloadPreview.serviceId) &&
        Number.isFinite(Date.parse(n.scheduledAt)),
    )
  );
}
