import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Plus,
  ChevronLeft,
  ChevronRight,
  Clock,
  RotateCcw,
  MessageCircle,
  CalendarDays,
  LockKeyhole,
  X,
} from 'lucide-react';
import { useI18n } from '../../i18n/context';
import type { TranslationKey } from '../../i18n/dictionaries';
import { useDemo } from '../booking/DemoProvider';
import { services, weeklyHours } from '../../data/config';
import {
  addDays,
  dayKey,
  timeKey,
  dateLabel,
  localToUtc,
  minuteNumber,
  weekday,
} from '../../domain/time';
import type { Booking, BookingStatus, Notification } from '../../domain/types';
import { Modal } from '../../components/Modal';
const statuses: BookingStatus[] = ['pending', 'confirmed', 'completed', 'no_show', 'cancelled'];
export default function AgendaPage() {
  const { t, lang } = useI18n(),
    demo = useDemo(),
    [day, setDay] = useState(
      () =>
        demo.data.bookings
          .find((b) => b.status !== 'cancelled' && dayKey(b.startUtc) >= dayKey())
          ?.startUtc.slice(0, 10) ?? dayKey(),
    ),
    [view, setView] = useState<'day' | 'week'>('day'),
    [person, setPerson] = useState(''),
    [status, setStatus] = useState(''),
    [reset, setReset] = useState(false),
    [blocking, setBlocking] = useState(false),
    [cancel, setCancel] = useState<string | null>(null),
    [selected, setSelected] = useState<Notification | null>(null),
    opened = useRef(false);
  useEffect(() => {
    if (!opened.current) {
      demo.process();
      opened.current = true;
    }
  }, [demo]);
  const active = demo.data.bookings.filter(
      (b) => dayKey(b.startUtc) === day && b.status !== 'cancelled',
    ),
    capacity =
      weeklyHours[weekday(day)].reduce((a, [s, e]) => a + minuteNumber(e) - minuteNumber(s), 0) *
      (person ? 1 : 2);
  const blockMinutes = demo.data.closures.reduce((sum, c) => {
    if (person && c.staffId && c.staffId !== person) return sum;
    const start = Math.max(+new Date(c.start), +localToUtc(day, '00:00')),
      end = Math.min(+new Date(c.end), +localToUtc(addDays(day, 1), '00:00'));
    if (end <= start) return sum;
    let total = 0;
    for (const [open, close] of weeklyHours[weekday(day)]) {
      total +=
        Math.max(
          0,
          Math.min(end, +localToUtc(day, close)) - Math.max(start, +localToUtc(day, open)),
        ) / 60000;
    }
    return sum + total * (!person && !c.staffId ? 2 : 1);
  }, 0);
  const occupied = active
      .filter((b) => !person || b.staffId === person)
      .reduce((a, b) => {
        const service = services.find((s) => s.id === b.serviceId);
        return a + (service?.durationMin ?? 0) + (service?.bufferMin ?? 0);
      }, 0),
    occupancy =
      capacity - blockMinutes > 0 ? Math.round((occupied / (capacity - blockMinutes)) * 100) : 0;
  const range = Array.from({ length: view === 'day' ? 1 : 7 }, (_, i) => addDays(day, i));
  const filtered = demo.data.bookings
    .filter(
      (b) =>
        range.includes(dayKey(b.startUtc)) &&
        (!person || b.staffId === person) &&
        (!status || b.status === status),
    )
    .sort((a, b) => a.startUtc.localeCompare(b.startUtc));
  const manage = (id: string, next: BookingStatus) => demo.transition(id, next);
  return (
    <div className="agenda-page section-shell">
      <div className="admin-banner">
        <LockKeyhole size={15} />
        {t('adminNotice')}
        <span>{t('noReal')}</span>
      </div>
      <div className="agenda-heading">
        <div>
          <p className="eyebrow">{t('adminEyebrow')}</p>
          <h1>{t('adminTitle')}</h1>
        </div>
        <div className="button-row">
          <button className="button secondary" onClick={() => setBlocking(true)}>
            <LockKeyhole size={16} />
            {t('block')}
          </button>
          <Link className="button" to="/reservar">
            <Plus size={18} />
            {t('newBooking')}
          </Link>
        </div>
      </div>
      <div className="kpi-grid">
        {[
          [t('appointments'), active.filter((b) => !person || b.staffId === person).length],
          [t('occupancy'), `${occupancy}%`],
          [t('pendingCount'), demo.data.bookings.filter((b) => b.status === 'pending').length],
          [
            t('remindersCount'),
            demo.data.notifications.filter((n) => n.kind === 'reminder' && n.status === 'scheduled')
              .length,
          ],
        ].map(([label, value]) => (
          <div key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      <section className="agenda-board">
        <div className="agenda-toolbar">
          <div className="date-navigator">
            <button
              className="icon-button"
              aria-label={t('back')}
              onClick={() => setDay(addDays(day, view === 'day' ? -1 : -7))}
            >
              <ChevronLeft size={18} />
            </button>
            <label className="sr-only" htmlFor="agenda-date">
              {t('date')}
            </label>
            <input
              id="agenda-date"
              type="date"
              value={day}
              onChange={(e) => e.target.value && setDay(e.target.value)}
            />
            <button
              className="icon-button"
              aria-label={t('next')}
              onClick={() => setDay(addDays(day, view === 'day' ? 1 : 7))}
            >
              <ChevronRight size={18} />
            </button>
          </div>
          <div className="segmented">
            {(['day', 'week'] as const).map((v) => (
              <button key={v} onClick={() => setView(v)} aria-pressed={view === v}>
                {t(v)}
              </button>
            ))}
          </div>
          <label>
            <span className="sr-only">{t('filterPro')}</span>
            <select value={person} onChange={(e) => setPerson(e.target.value)}>
              <option value="">{t('allStaff')}</option>
              <option value="a">{t('a')}</option>
              <option value="b">{t('b')}</option>
            </select>
          </label>
          <label>
            <span className="sr-only">{t('filterStatus')}</span>
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">
                {t('status')}: {t('all')}
              </option>
              {statuses.map((s) => (
                <option key={s} value={s}>
                  {t(s === 'cancelled' ? 'cancelledStatus' : s)}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className={`agenda-columns ${view === 'week' ? 'week-view' : ''}`}>
          {range.map((d) => (
            <div className="agenda-day" key={d}>
              <h2>
                <CalendarDays size={16} />
                {dateLabel(localToUtc(d, '12:00'), lang, true)}
              </h2>
              {filtered
                .filter((b) => dayKey(b.startUtc) === d)
                .map((b) => (
                  <Appointment
                    key={b.id}
                    b={b}
                    cancel={() => setCancel(b.id)}
                    change={(s) => manage(b.id, s)}
                  />
                ))}
              {filtered.filter((b) => dayKey(b.startUtc) === d).length === 0 && (
                <p className="agenda-empty">{t('noAppointments')}</p>
              )}
            </div>
          ))}
        </div>
      </section>
      {demo.data.closures.length > 0 && (
        <section className="closures-panel">
          <h2>{t('closures')}</h2>
          {demo.data.closures.map((c) => (
            <div key={c.id}>
              <LockKeyhole size={16} />
              <span>
                {dateLabel(c.start, lang, true)} · {timeKey(c.start)} —{' '}
                {dateLabel(c.end, lang, true)} · {timeKey(c.end)} /{' '}
                {t(c.staffId ? (c.staffId as 'a' | 'b') : 'allStaff')}
              </span>
              <button
                className="icon-button"
                aria-label={t('removeBlock')}
                onClick={() => demo.unblock(c.id)}
              >
                <X size={18} />
              </button>
            </div>
          ))}
        </section>
      )}
      <section className="notifications-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">WHATSAPP / DEMO</p>
            <h2>{t('notifications')}</h2>
          </div>
          <p>{t('notificationNote')}</p>
        </div>
        <div className="notification-clock">
          <Clock size={18} />
          <span>
            {t('demoClock')}: {dateLabel(new Date(Date.now() + demo.data.clockOffset), lang, true)}{' '}
            · {timeKey(new Date(Date.now() + demo.data.clockOffset))}
          </span>
          <div className="button-row">
            <button className="button secondary" onClick={() => demo.process(24 * 3600000)}>
              {t('advance')}
            </button>
            <button className="text-link dark" onClick={() => demo.process(0, true)}>
              {t('resetClock')}
            </button>
            <button className="button" onClick={() => demo.process()}>
              <MessageCircle size={16} />
              {t('simulate')}
            </button>
          </div>
        </div>
        <div className="notification-layout">
          <div className="notification-list">
            {demo.data.notifications.length === 0 && (
              <p className="empty-state">{t('noNotifications')}</p>
            )}
            {[...demo.data.notifications].reverse().map((n) => (
              <button
                key={n.id}
                className={`notification-item ${selected?.id === n.id ? 'active' : ''}`}
                onClick={() => setSelected(n)}
              >
                <span className="notification-kind">
                  <MessageCircle size={18} />
                  <span>
                    <strong>{t(n.kind)}</strong>
                    <small>
                      {n.payloadPreview.alias} · {dateLabel(n.scheduledAt, lang, true)} ·{' '}
                      {timeKey(n.scheduledAt)}
                    </small>
                  </span>
                </span>
                <span className={`status-pill ${n.status}`}>{t(n.status)}</span>
                <ArrowUpRight size={15} />
              </button>
            ))}
          </div>
          <div className="chat-preview">
            <div className="chat-heading">
              <span className="chat-avatar">D/A</span>
              <div>
                <strong>Salón Daniel Alcaraz</strong>
                <small>{t('proposedTemplate')}</small>
              </div>
            </div>
            <div className="chat-body">
              <span className="chat-date">{t('notificationPreview')}</span>
              {(selected ?? demo.data.notifications.at(-1)) ? (
                <MessagePreview
                  notification={
                    demo.data.notifications.find((n) => n.id === selected?.id) ??
                    demo.data.notifications.at(-1)!
                  }
                />
              ) : (
                <p>{t('noNotifications')}</p>
              )}
            </div>
            <div className="chat-foot">
              <LockKeyhole size={13} />
              {t('noReal')}
            </div>
          </div>
        </div>
      </section>
      <div className="reset-row">
        <p>
          {t('saved')} · {t('demoShort')}
        </p>
        <button className="text-link dark" onClick={() => setReset(true)}>
          <RotateCcw size={15} />
          {t('reset')}
        </button>
      </div>
      {reset && (
        <Modal title={t('resetTitle')} onClose={() => setReset(false)}>
          <p>{t('resetText')}</p>
          <div className="button-row">
            <button
              className="button danger"
              onClick={() => {
                demo.reset();
                setSelected(null);
                setReset(false);
              }}
            >
              {t('resetConfirm')}
            </button>
            <button className="button secondary" onClick={() => setReset(false)}>
              {t('keep')}
            </button>
          </div>
        </Modal>
      )}
      {cancel && (
        <Modal title={t('cancelTitle')} onClose={() => setCancel(null)}>
          <p>{t('cancelText')}</p>
          <div className="button-row">
            <button
              className="button danger"
              onClick={() => {
                manage(cancel, 'cancelled');
                setCancel(null);
              }}
            >
              {t('cancelConfirm')}
            </button>
            <button className="button secondary" onClick={() => setCancel(null)}>
              {t('keep')}
            </button>
          </div>
        </Modal>
      )}
      {blocking && (
        <BlockDialog onClose={() => setBlocking(false)} initialDay={day} initialStaff={person} />
      )}
    </div>
  );
}
function Appointment({
  b,
  cancel,
  change,
}: {
  b: Booking;
  cancel: () => void;
  change: (s: BookingStatus) => void;
}) {
  const { t } = useI18n(),
    service = services.find((s) => s.id === b.serviceId)!;
  return (
    <article className={`appointment-card ${b.status}`}>
      <div className="appointment-time">
        <strong>{timeKey(b.startUtc)}</strong>
        <small>{timeKey(b.endUtc)}</small>
      </div>
      <div className="appointment-main">
        <div>
          <span className="eyebrow">{t(b.staffId as 'a' | 'b')}</span>
          <span className={`status-pill ${b.status}`}>
            {t(b.status === 'cancelled' ? 'cancelledStatus' : b.status)}
          </span>
        </div>
        <h3>{t(service.labelKey as TranslationKey)}</h3>
        <p>
          {b.customerAlias} · {service.durationMin} {t('minutes')}
        </p>
        <div className="appointment-actions">
          {['pending', 'confirmed'].includes(b.status) && (
            <>
              <Link to={`/reservar?modificar=${b.id}`}>{t('modify')}</Link>
              <button onClick={cancel}>{t('cancel')}</button>
              {b.status === 'confirmed' ? (
                <>
                  <button onClick={() => change('completed')}>{t('markCompleted')}</button>
                  <button onClick={() => change('no_show')}>{t('markNoShow')}</button>
                </>
              ) : (
                <button onClick={() => change('confirmed')}>{t('confirmPending')}</button>
              )}
            </>
          )}
          <Link to={`/reservar?reserva=${b.id}`} aria-label={`${t('manage')} ${b.customerAlias}`}>
            <ArrowUpRight size={18} />
          </Link>
        </div>
      </div>
    </article>
  );
}
function MessagePreview({ notification: n }: { notification: Notification }) {
  const { t, lang } = useI18n();
  return (
    <div className="chat-bubble">
      <p>
        {t('hello')}, {n.payloadPreview.alias}.
      </p>
      <p>
        {t(
          n.kind === 'confirmation'
            ? 'confirmationMessage'
            : n.kind === 'reminder'
              ? 'reminderMessage'
              : 'cancellationMessage',
        )}{' '}
        {dateLabel(n.payloadPreview.startUtc, lang)} {t('at')} {timeKey(n.payloadPreview.startUtc)}.
      </p>
      {n.kind !== 'cancellation' && (
        <>
          <p>
            {t('service')}: {t(n.payloadPreview.serviceId as TranslationKey)}.
          </p>
          <Link to={`/reservar?reserva=${n.bookingId}`}>{t('managementLink')} ↗</Link>
        </>
      )}
      <small>
        {timeKey(n.scheduledAt)} · {t(n.status)}
      </small>
    </div>
  );
}
function BlockDialog({
  onClose,
  initialDay,
  initialStaff,
}: {
  onClose: () => void;
  initialDay: string;
  initialStaff: string;
}) {
  const { t } = useI18n(),
    demo = useDemo(),
    [day, setDay] = useState(initialDay),
    [start, setStart] = useState('09:00'),
    [end, setEnd] = useState('10:00'),
    [person, setPerson] = useState(initialStaff),
    [error, setError] = useState(false);
  return (
    <Modal title={t('blockTitle')} onClose={onClose}>
      <p>{t('blockNote')}</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (
            !demo.block({
              start: localToUtc(day, start).toISOString(),
              end: localToUtc(day, end).toISOString(),
              staffId: person || undefined,
            })
          )
            setError(true);
          else onClose();
        }}
      >
        <label htmlFor="block-date">{t('date')}</label>
        <input
          id="block-date"
          required
          type="date"
          min={dayKey()}
          value={day}
          onChange={(e) => setDay(e.target.value)}
        />
        <div className="form-two">
          <label>
            {t('start')}
            <input type="time" required value={start} onChange={(e) => setStart(e.target.value)} />
          </label>
          <label>
            {t('end')}
            <input type="time" required value={end} onChange={(e) => setEnd(e.target.value)} />
          </label>
        </div>
        <label htmlFor="block-person">{t('professional')}</label>
        <select id="block-person" value={person} onChange={(e) => setPerson(e.target.value)}>
          <option value="">{t('allStaff')}</option>
          <option value="a">{t('a')}</option>
          <option value="b">{t('b')}</option>
        </select>
        {error && (
          <p className="form-error" role="alert">
            {t('blockError')}
          </p>
        )}
        <button type="submit" className="button">
          {t('saveBlock')}
          <Plus size={16} />
        </button>
      </form>
    </Modal>
  );
}
