import { describe, expect, it } from 'vitest';
import { emptyData, LocalBookingRepository, seedData } from './bookingRepository';
describe('versioned demo repository', () => {
  it('keeps new changes in memory if a write fails while old storage is readable', () => {
    const saved = JSON.stringify(emptyData());
    const repo = new LocalBookingRepository({
      getItem: () => saved,
      setItem: () => { throw new Error('QuotaExceededError'); },
    });
    repo.load();
    const next = emptyData();
    next.clockOffset = 86400000;
    repo.save(next);
    expect(repo.load().clockOffset).toBe(86400000);
    expect(repo.warning).toBe(true);
  });
  it('persists and reloads data', () => {
    const memory = new Map<string, string>(),
      storage = {
        getItem: (k: string) => memory.get(k) ?? null,
        setItem: (k: string, v: string) => {
          memory.set(k, v);
        },
      },
      repo = new LocalBookingRepository(storage);
    const data = seedData();
    repo.save(data);
    expect(new LocalBookingRepository(storage).load()).toEqual(data);
  });
  it('handles corrupt and unsupported data without crashing', () => {
    for (const raw of [
      'bad',
      '{"version":2}',
      '{"version":1,"clockOffset":0,"bookings":[null],"closures":[],"notifications":[]}',
    ]) {
      const repo = new LocalBookingRepository({ getItem: () => raw, setItem: () => {} });
      expect(repo.load()).toEqual(emptyData());
      expect(repo.warning).toBe(true);
    }
  });
  it('falls back to memory when storage denied', () => {
    const repo = new LocalBookingRepository(undefined),
      data = emptyData();
    data.clockOffset = 123;
    expect(repo.save(data)).toBe(false);
    expect(repo.load().clockOffset).toBe(123);
    expect(repo.warning).toBe(true);
  });
  it('reset clears previous history and reseeds fictitious records', () => {
    const store = new Map<string, string>(),
      repo = new LocalBookingRepository({
        getItem: (k) => store.get(k) ?? null,
        setItem: (k, v) => {
          store.set(k, v);
        },
      });
    const data = emptyData();
    data.clockOffset = 123;
    repo.save(data);
    const reset = repo.reset();
    expect(reset.clockOffset).toBe(0);
    expect(reset.closures).toEqual([]);
    expect(reset.bookings.length).toBeGreaterThan(0);
    expect(
      reset.bookings.every(
        (b) => b.customerAlias.startsWith('Demo') && b.phoneDemo === '000000000',
      ),
    ).toBe(true);
  });
});
