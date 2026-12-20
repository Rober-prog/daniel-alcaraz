import type { Booking, Notification } from '../domain/types';
export interface NotificationProvider {
  reconcile(booking: Booking, previous: Notification[], now: Date): Notification[];
  process(items: Notification[], now: Date): Notification[];
}
export class MockNotificationProvider implements NotificationProvider {
  reconcile(b: Booking, previous: Notification[], now: Date) {
    const items = previous.map((n) =>
      n.bookingId === b.id &&
      n.status === 'scheduled' &&
      (!n.idempotencyKey.startsWith(`${b.id}:${b.revision}:`) ||
        !b.reminderOptIn ||
        b.status === 'cancelled')
        ? { ...n, status: 'skipped' as const }
        : n,
    );
    if (!b.reminderOptIn || !['confirmed', 'cancelled'].includes(b.status)) return items;
    const kinds: Notification['kind'][] =
      b.status === 'cancelled' ? ['cancellation'] : ['confirmation', 'reminder'];
    for (const kind of kinds) {
      const key = `${b.id}:${b.revision}:${kind}`;
      if (items.some((n) => n.idempotencyKey === key)) continue;
      const scheduled = kind === 'reminder' ? new Date(+new Date(b.startUtc) - 24 * 3600000) : now;
      items.push({
        id: crypto.randomUUID(),
        bookingId: b.id,
        kind,
        scheduledAt: scheduled.toISOString(),
        status: kind === 'reminder' ? (+scheduled <= +now ? 'skipped' : 'scheduled') : 'simulated',
        payloadPreview: { alias: b.customerAlias, startUtc: b.startUtc, serviceId: b.serviceId },
        idempotencyKey: key,
      });
    }
    return items;
  }
  process(items: Notification[], now: Date) {
    return items.map((n) =>
      n.status === 'scheduled' && +new Date(n.scheduledAt) <= +now
        ? { ...n, status: 'simulated' as const }
        : n,
    );
  }
}
