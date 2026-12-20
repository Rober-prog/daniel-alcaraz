import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Clock, CalendarDays, Leaf } from 'lucide-react';
import { useI18n } from '../../i18n/context';
import type { TranslationKey } from '../../i18n/dictionaries';
import { services, staff, config } from '../../data/config';
import { addDays, dayKey, dateLabel, localToUtc, timeKey } from '../../domain/time';
import { getSlots, uniqueSlots } from '../../domain/availability';
import { useDemo } from './DemoProvider';
import { Modal } from '../../components/Modal';
import { HairArt } from '../../components/HairArt';
import type { Booking } from '../../domain/types';
const steps = ['service', 'professional', 'dateTime', 'yourData', 'review'] as const;
export default function BookingPage() {
  const { t, lang } = useI18n(),
    demo = useDemo(),
    [params] = useSearchParams(),
    navigate = useNavigate(),
    heading = useRef<HTMLHeadingElement>(null);
  const edit = demo.data.bookings.find((b) => b.id === params.get('modificar'));
  const [step, setStep] = useState(0),
    [serviceId, setServiceId] = useState(edit?.serviceId ?? params.get('servicio') ?? ''),
    [staffId, setStaffId] = useState(edit?.staffId ?? ''),
    [day, setDay] = useState(edit ? dayKey(edit.startUtc) : dayKey()),
    [startUtc, setStartUtc] = useState(''),
    [alias, setAlias] = useState(edit?.customerAlias ?? ''),
    [phone, setPhone] = useState(edit?.phoneDemo ?? ''),
    [optIn, setOptIn] = useState(edit?.reminderOptIn ?? false),
    [ack, setAck] = useState(false),
    [error, setError] = useState('');
  const service = services.find((s) => s.id === serviceId),
    slots = service
      ? uniqueSlots(
          getSlots({
            day,
            serviceId,
            staffId,
            bookings: demo.data.bookings,
            closures: demo.data.closures,
            excludeId: edit?.id,
          }),
        )
      : [];
  useEffect(() => {
    heading.current?.focus();
  }, [step]);
  function goNext() {
    setError('');
    if (
      step === 3 &&
      (!/^Demo(?:\b|\s)/i.test(alias.trim()) ||
        alias.trim().length > 40 ||
        phone !== '000000000' ||
        !ack)
    ) {
      setError(t('aliasError'));
      return;
    }
    setStep(step + 1);
  }
  function confirm() {
    const booking = demo.reserve(
      {
        serviceId,
        staffId: staffId || undefined,
        startUtc,
        customerAlias: alias.trim(),
        phoneDemo: phone,
        reminderOptIn: optIn,
      },
      edit?.id,
    );
    if (!booking) {
      setError(t('conflict'));
      setStartUtc('');
      setStep(2);
      return;
    }
    navigate(`/reservar?reserva=${booking.id}`, { replace: true });
  }
  if (params.get('reserva')) return <BookingResult id={params.get('reserva')!} />;
  if (params.get('modificar') && (!edit || !['pending', 'confirmed'].includes(edit.status)))
    return (
      <div className="standalone-message">
        <h1>{t('bookingMissing')}</h1>
        <Link to="/demo/agenda" className="button">
          {t('seeAgenda')}
        </Link>
      </div>
    );
  return (
    <div className="booking-page">
      <aside className="booking-aside">
        <p className="eyebrow">{t('bookingEyebrow')}</p>
        <h1>{t(edit ? 'editTitle' : 'bookingTitle')}</h1>
        <p>{t('bookingSub')}</p>
        <div className="booking-art">
          <HairArt label={t('hairArt')} tone="light" />
        </div>
        <div className="aside-footer">
          <Leaf size={18} />
          {t('noReal')}
        </div>
      </aside>
      <div className="booking-workspace">
        <nav className="stepper" aria-label={t('review')}>
          {steps.map((key, i) => (
            <button
              key={key}
              disabled={i > step}
              onClick={() => {
                setStep(i);
                setError('');
              }}
              aria-current={i === step ? 'step' : undefined}
              aria-label={`${i + 1}. ${t(key)}`}
            >
              <span>{i < step ? <Check size={14} /> : String(i + 1).padStart(2, '0')}</span>
              <small>{t(key)}</small>
            </button>
          ))}
        </nav>
        <p className="demo-notice">
          <span className="demo-dot" />
          {t('demoDataNote')}
        </p>
        <div className="wizard-panel" key={step}>
          <p className="eyebrow">0{step + 1} / 05</p>
          <h2 ref={heading} tabIndex={-1}>
            {t(
              (['chooseService', 'choosePro', 'chooseDate', 'chooseData', 'checkBooking'] as const)[
                step
              ],
            )}
          </h2>
          {step === 0 && (
            <div className="booking-service-list">
              {services
                .filter((s) => s.active)
                .map((s) => (
                  <button
                    key={s.id}
                    className={`choice service-choice ${s.id === serviceId ? 'selected' : ''}`}
                    aria-pressed={s.id === serviceId}
                    onClick={() => {
                      setServiceId(s.id);
                      setStartUtc('');
                    }}
                  >
                    <span>
                      <strong>{t(s.labelKey as TranslationKey)}</strong>
                      <small>
                        {s.durationMin} {t('minutes')} · {t('tariff')}
                      </small>
                    </span>
                    <span className="radio-dot">{s.id === serviceId && <Check size={13} />}</span>
                  </button>
                ))}
            </div>
          )}
          {step === 1 && (
            <>
              <p>{t('fictitiousTeam')}</p>
              <div className="professional-choices">
                {['', ...staff.map((p) => p.id)].map((id) => (
                  <button
                    key={id}
                    className={`choice professional-choice ${staffId === id ? 'selected' : ''}`}
                    aria-pressed={staffId === id}
                    onClick={() => {
                      setStaffId(id);
                      setStartUtc('');
                    }}
                  >
                    <span className="professional-avatar">
                      {id ? id.toUpperCase() : <Leaf size={24} />}
                    </span>
                    <strong>{t(id ? (id as 'a' | 'b') : 'noPreference')}</strong>
                    <small>{id ? t('fictitiousTeam') : t('firstAvailable')}</small>
                    <span className="radio-dot">{staffId === id && <Check size={13} />}</span>
                  </button>
                ))}
              </div>
            </>
          )}
          {step === 2 && (
            <>
              <div className="calendar-input">
                <label htmlFor="booking-date">{t('date')}</label>
                <input
                  id="booking-date"
                  type="date"
                  min={dayKey()}
                  max={addDays(dayKey(), config.horizonDays - 1)}
                  value={day}
                  onChange={(e) => {
                    setDay(e.target.value);
                    setStartUtc('');
                  }}
                />
              </div>
              <div className="date-strip">
                {Array.from({ length: 7 }, (_, i) => addDays(dayKey(), i)).map((d) => (
                  <button
                    key={d}
                    aria-pressed={d === day}
                    onClick={() => {
                      setDay(d);
                      setStartUtc('');
                    }}
                  >
                    <small>
                      {new Intl.DateTimeFormat(lang, {
                        weekday: 'short',
                        timeZone: 'Europe/Madrid',
                      }).format(localToUtc(d, '12:00'))}
                    </small>
                    <strong>{d.slice(-2)}</strong>
                  </button>
                ))}
              </div>
              <h3 className="small-heading">{t('availableTimes')}</h3>
              <div className="time-slots">
                {slots.map((s) => (
                  <button
                    className={s.startUtc === startUtc ? 'selected' : ''}
                    key={s.startUtc}
                    aria-pressed={s.startUtc === startUtc}
                    onClick={() => setStartUtc(s.startUtc)}
                  >
                    {timeKey(s.startUtc)}
                  </button>
                ))}
              </div>
              {slots.length === 0 && <p className="empty-state">{t('noSlots')}</p>}
              <p className="fine-print">
                <Clock size={14} />
                {t('timezone')}
              </p>
            </>
          )}
          {step === 3 && (
            <form
              id="demo-data-form"
              onSubmit={(e) => {
                e.preventDefault();
                goNext();
              }}
            >
              <button
                type="button"
                className="button secondary fill-demo"
                onClick={() => {
                  setAlias('Demo');
                  setPhone('000000000');
                }}
              >
                {t('fillDemo')}
                <Sparkle />
              </button>
              <label htmlFor="alias">{t('alias')}</label>
              <input
                id="alias"
                autoComplete="off"
                value={alias}
                maxLength={40}
                onChange={(e) => setAlias(e.target.value)}
                placeholder="Demo"
                required
                aria-describedby={error ? 'booking-error' : undefined}
              />
              <label htmlFor="demo-phone">{t('phoneDemo')}</label>
              <input
                id="demo-phone"
                type="tel"
                autoComplete="off"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="000000000"
                aria-describedby="phone-hint"
                required
              />
              <p id="phone-hint" className="fine-print">
                {t('phoneHint')}
              </p>
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={optIn}
                  onChange={(e) => setOptIn(e.target.checked)}
                />
                <span>
                  {t('optIn')}
                  <small>{t('optInHint')}</small>
                </span>
              </label>
              <label className="checkbox-row">
                <input type="checkbox" checked={ack} onChange={(e) => setAck(e.target.checked)} />
                <span>
                  {t('dataAcknowledgment')} <Link to="/privacidad">{t('privacy')} ↗</Link>
                </span>
              </label>
            </form>
          )}
          {step === 4 && service && (
            <>
              <dl className="booking-summary">
                <SummaryRow label={t('service')} value={t(service.labelKey as TranslationKey)} />
                <SummaryRow
                  label={t('professional')}
                  value={t(
                    (staffId || slots.find((s) => s.startUtc === startUtc)?.staffId || 'a') as
                      'a' | 'b',
                  )}
                />
                <SummaryRow
                  label={t('dateTime')}
                  value={`${dateLabel(startUtc, lang)} · ${timeKey(startUtc)}`}
                />
                <SummaryRow
                  label={t('duration')}
                  value={`${service.durationMin} ${t('minutes')} · ${t('tariff')}`}
                />
                <SummaryRow label={t('alias')} value={alias} />
                <SummaryRow label={t('phoneDemo')} value={phone} />
                <SummaryRow label="WhatsApp" value={t(optIn ? 'simulated' : 'skipped')} />
              </dl>
              <p className="fine-print">
                {t('saved')} · {t('notSent')}
              </p>
            </>
          )}
          {error && (
            <p id="booking-error" className="form-error" role="alert">
              {error}
            </p>
          )}
          <div className="wizard-actions">
            {step > 0 ? (
              <button
                className="text-link dark"
                onClick={() => {
                  setStep(step - 1);
                  setError('');
                }}
              >
                <ArrowLeft size={17} />
                {t('back')}
              </button>
            ) : (
              <Link to="/" className="text-link dark">
                <ArrowLeft size={17} />
                {t('back')}
              </Link>
            )}
            {step < 4 ? (
              <button
                className="button"
                type={step === 3 ? 'submit' : 'button'}
                form={step === 3 ? 'demo-data-form' : undefined}
                disabled={step === 0 ? !service : step === 2 ? !startUtc : false}
                onClick={step === 3 ? undefined : goNext}
              >
                {t('next')}
                <ArrowRight size={17} />
              </button>
            ) : (
              <button className="button" onClick={confirm}>
                {t(edit ? 'saveChanges' : 'confirmBooking')}
                <Check size={17} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
function Sparkle() {
  return <Check size={15} />;
}
function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
function BookingResult({ id }: { id: string }) {
  const { t, lang } = useI18n(),
    { data, transition } = useDemo(),
    [cancel, setCancel] = useState(false),
    navigate = useNavigate();
  const b = data.bookings.find((b) => b.id === id);
  if (!b)
    return (
      <div className="standalone-message">
        <h1>{t('bookingMissing')}</h1>
        <Link to="/reservar" className="button">
          {t('book')}
        </Link>
      </div>
    );
  const service = services.find((s) => s.id === b.serviceId)!,
    cancelled = b.status === 'cancelled';
  return (
    <div className="result-page section-shell">
      <span className="result-icon">
        {cancelled ? <CalendarDays size={28} /> : <Check size={30} />}
      </span>
      <p className="eyebrow">{t('demoShort')}</p>
      <h1>{t(cancelled ? 'cancelled' : 'simulatedBooking')}</h1>
      <p className="result-subtitle">{t(cancelled ? 'bookingCancelled' : 'notSent')}</p>
      <dl className="booking-summary">
        <SummaryRow label={t('reference')} value={b.id.slice(0, 8).toUpperCase()} />
        <SummaryRow label={t('service')} value={t(service.labelKey as TranslationKey)} />
        <SummaryRow label={t('professional')} value={t(b.staffId as 'a' | 'b')} />
        <SummaryRow
          label={t('dateTime')}
          value={`${dateLabel(b.startUtc, lang)} · ${timeKey(b.startUtc)}`}
        />
        <SummaryRow label={t('alias')} value={b.customerAlias} />
        <SummaryRow
          label={t('status')}
          value={t(b.status === 'cancelled' ? 'cancelledStatus' : b.status)}
        />
      </dl>
      <div className="button-row">
        {['pending', 'confirmed'].includes(b.status) && (
          <>
            <button className="button" onClick={() => navigate(`/reservar?modificar=${id}`)}>
              {t('modify')}
              <ArrowUpRightIcon />
            </button>
            <button className="button secondary" onClick={() => setCancel(true)}>
              {t('cancel')}
            </button>
          </>
        )}
        {!cancelled && (
          <button
            className="text-link dark"
            onClick={() => downloadIcs(b, t(service.labelKey as TranslationKey))}
          >
            {t('calendar')}
            <CalendarDays size={16} />
          </button>
        )}
      </div>
      <Link className="text-link dark" to="/demo/agenda">
        {t('seeAgenda')}
        <ArrowRight size={16} />
      </Link>
      {cancel && (
        <Modal title={t('cancelTitle')} onClose={() => setCancel(false)}>
          <p>{t('cancelText')}</p>
          <div className="button-row">
            <button
              className="button danger"
              onClick={() => {
                transition(id, 'cancelled');
                setCancel(false);
              }}
            >
              {t('cancelConfirm')}
            </button>
            <button className="button secondary" onClick={() => setCancel(false)}>
              {t('keep')}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
function ArrowUpRightIcon() {
  return <ArrowRight size={16} />;
}
function downloadIcs(b: Booking, service: string) {
  const stamp = (s: string) => s.replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const text = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Roblanz//Demo//ES',
    'BEGIN:VEVENT',
    `UID:${b.id}@demo.local`,
    `DTSTAMP:${stamp(new Date().toISOString())}`,
    `DTSTART:${stamp(b.startUtc)}`,
    `DTEND:${stamp(b.endUtc)}`,
    `SUMMARY:DEMO - ${service}`,
    'DESCRIPTION:Reserva simulada. No enviada al salon.',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
  const url = URL.createObjectURL(new Blob([text], { type: 'text/calendar;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'reserva-DEMO.ics';
  a.click();
  URL.revokeObjectURL(url);
}
