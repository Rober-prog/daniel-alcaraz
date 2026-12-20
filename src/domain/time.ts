import { formatInTimeZone, fromZonedTime } from 'date-fns-tz';
import { config } from '../data/config';
export const dayKey = (date: Date | string = new Date()) =>
  formatInTimeZone(date, config.timezone, 'yyyy-MM-dd');
export const timeKey = (date: Date | string) => formatInTimeZone(date, config.timezone, 'HH:mm');
export const localToUtc = (day: string, time: string) =>
  fromZonedTime(`${day}T${time}:00`, config.timezone);
export function addDays(day: string, count: number) {
  const date = new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
}
export const weekday = (day: string) => new Date(`${day}T12:00:00Z`).getUTCDay();
export function dateLabel(date: Date | string, lang: 'es' | 'ca', short = false) {
  return new Intl.DateTimeFormat(lang === 'es' ? 'es-ES' : 'ca-ES', {
    timeZone: config.timezone,
    day: 'numeric',
    month: short ? 'short' : 'long',
    ...(short ? {} : { weekday: 'long' }),
  }).format(new Date(date));
}
export const minuteNumber = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
export const minuteTime = (n: number) =>
  `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;
