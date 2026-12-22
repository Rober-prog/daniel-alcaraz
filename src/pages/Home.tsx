import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowUpRight, ArrowRight, Leaf, MoveUpRight } from 'lucide-react';
import { useI18n } from '../i18n/context';
import type { TranslationKey } from '../i18n/dictionaries';
import { services } from '../data/config';
import { Modal } from '../components/Modal';
import { HairArt } from '../components/HairArt';
const publicAsset = (path: string) => `${import.meta.env.BASE_URL}${path}`;
const artworks = [
  {
    id: 1,
    category: 'filterColor',
    title: 'art1',
    alt: 'galleryPhoto1Alt',
    src: publicAsset('images/trabajo1.webp'),
    width: 765,
    height: 1020,
  },
  {
    id: 2,
    category: 'filterColor',
    title: 'art2',
    alt: 'galleryPhoto2Alt',
    src: publicAsset('images/trabajo2.webp'),
    width: 765,
    height: 1020,
  },
  {
    id: 3,
    category: 'filterStyle',
    title: 'art3',
    alt: 'galleryPhoto3Alt',
    src: publicAsset('images/trabajo3.png'),
    width: 852,
    height: 1846,
  },
  {
    id: 4,
    category: 'filterSalon',
    title: 'art4',
    alt: 'galleryPhoto4Alt',
    src: publicAsset('images/salon1.webp'),
    width: 765,
    height: 1020,
  },
  {
    id: 5,
    category: 'filterStyle',
    title: 'art5',
    alt: 'galleryPhoto5Alt',
    src: publicAsset('images/trabajo4.png'),
    width: 1086,
    height: 1448,
  },
  {
    id: 6,
    category: 'filterColor',
    title: 'art6',
    alt: 'galleryPhoto6Alt',
    src: publicAsset('images/trabajo5.png'),
    width: 1111,
    height: 1416,
  },
] as const;
export default function Home() {
  const { t } = useI18n(),
    [filter, setFilter] = useState('all'),
    [lightbox, setLightbox] = useState<number | null>(null);
  const visiblePhotos = artworks.filter((a) => filter === 'all' || a.category === filter);
  const activePhoto = artworks.find((a) => a.id === lightbox);
  function movePhoto(direction: number) {
    const index = visiblePhotos.findIndex((a) => a.id === lightbox);
    setLightbox(
      visiblePhotos[(index + direction + visiblePhotos.length) % visiblePhotos.length].id,
    );
  }
  useEffect(() => {
    const elements = document.querySelectorAll('.reveal');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('visible');
            if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
              e.target.animate(
                [
                  { opacity: 0, transform: 'translateY(18px)' },
                  { opacity: 1, transform: 'none' },
                ],
                { duration: 480, easing: 'cubic-bezier(0,0,.2,1)' },
              );
            observer.unobserve(e.target);
          }
        });
      },
      { threshold: 0.08 },
    );
    elements.forEach((e) => observer.observe(e));
    return () => observer.disconnect();
  }, []);
  return (
    <>
      <section className="hero">
        <div className="hero-art">
          <HairArt label={t('hairArt')} />
        </div>
        <div className="hero-content">
          <p className="eyebrow">
            <span />
            {t('heroEyebrow')}
          </p>
          <h1>
            {t('heroOne')}
            <br />
            <em>{t('heroTwo')}</em>
          </h1>
          <p className="hero-description">{t('heroText')}</p>
          <div className="hero-buttons">
            <Link to="/reservar" className="button">
              {t('book')}
              <ArrowUpRight size={19} />
            </Link>
            <a className="text-link" href="#salon">
              {t('discover')}
              <ArrowRight size={18} />
            </a>
          </div>
          <p className="hero-note">
            <span className="thin-line" />
            {t('heroNote')}
          </p>
        </div>
        <div className="hero-bottom">
          <a href="#salon">
            <ArrowDown size={16} />
            <span>{t('scroll')}</span>
          </a>
          <span className="hero-coordinates">
            {t('natural')}
            <br />
            OLESA DE MONTSERRAT
          </span>
        </div>
        <div className="hero-index">
          01 <span>/ 05</span>
        </div>
      </section>
      <div className="statement-strip">
        <span>{t('natural')}</span>
        <p>
          {t('personal')} <em>{t('personalTwo')}</em>
        </p>
        <Leaf strokeWidth={1} size={26} />
      </div>
      <section className="salon-section section-shell" id="salon">
        <div className="salon-visual reveal">
          <img
            src={publicAsset('images/daniel-alcaraz.png')}
            width="1130"
            height="1392"
            alt="Daniel Alcaraz"
            loading="lazy"
          />
          <div className="image-note">{t('craft')}</div>
        </div>
        <div className="salon-copy reveal">
          <p className="eyebrow">{t('introLabel')}</p>
          <h2>{t('salonTitle')}</h2>
          <p>{t('salonText')}</p>
          <div className="salon-signature">
            <img src={publicAsset('images/logo-dark.png')} width="62" height="53" alt="" />
            <span>{t('salonFoot')}</span>
          </div>
          <a href="#servicios" className="text-link dark">
            {t('services')}
            <ArrowUpRight size={20} />
          </a>
        </div>
      </section>
      <section className="services-section section-shell" id="servicios">
        <div className="section-heading reveal">
          <div>
            <p className="eyebrow">{t('servicesLabel')}</p>
            <h2>{t('servicesTitle')}</h2>
          </div>
          <p>{t('servicesText')}</p>
        </div>
        <div className="service-grid">
          {services.map((s, i) => (
            <article className="service-card reveal" key={s.id}>
              <div className="service-top">
                <span>0{i + 1}</span>
                <span className="service-rule" aria-hidden="true" />
              </div>
              <h3>{t(s.labelKey as TranslationKey)}</h3>
              <p>{t(`${s.labelKey}Text` as TranslationKey)}</p>
              <div className="service-bottom">
                <span>
                  {s.durationMin} {t('minutes')} / {t('tariff')}
                </span>
                <Link
                  to={`/reservar?servicio=${s.id}`}
                  aria-label={`${t('consult')}: ${t(s.labelKey as TranslationKey)}`}
                >
                  <ArrowUpRight size={23} />
                </Link>
              </div>
            </article>
          ))}
        </div>
        <p className="fine-print">{t('catalogueNote')}</p>
      </section>
      <section className="philosophy-section" id="filosofia">
        <div className="philosophy-art">
          <HairArt label={t('hairArt')} />
        </div>
        <div className="philosophy-copy reveal">
          <p className="eyebrow">
            <Leaf size={16} />
            {t('philosophyLabel')}
          </p>
          <h2>{t('philosophyTitle')}</h2>
          <p>{t('philosophyText')}</p>
          <div className="philosophy-rule" />
          <span className="philosophy-foot">{t('philosophyFoot')}</span>
        </div>
      </section>
      <section className="gallery-section section-shell" id="galeria">
        <div className="section-heading reveal">
          <div>
            <p className="eyebrow">{t('galleryLabel')}</p>
            <h2>{t('galleryTitle')}</h2>
          </div>
          <p>{t('galleryText')}</p>
        </div>
        <div className="gallery-filters" aria-label={t('gallery')}>
          {(['all', 'filterColor', 'filterStyle', 'filterSalon'] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)} aria-pressed={filter === f}>
              {t(f)}
            </button>
          ))}
        </div>
        <div className="gallery-grid">
          {visiblePhotos.map((a) => (
            <button
              className={`gallery-item art-${a.id}`}
              key={a.id}
              onClick={() => setLightbox(a.id)}
              aria-label={t(a.title)}
            >
              <img src={a.src} width={a.width} height={a.height} loading="lazy" alt={t(a.alt)} />
              <span>
                <small>
                  {t(a.category)} / 0{a.id}
                </small>
                <strong>{t(a.title)}</strong>
                <MoveUpRight size={20} />
              </span>
            </button>
          ))}
        </div>
      </section>
      <section className="reviews-section section-shell reveal">
        <span className="quote-symbol">“</span>
        <h2>{t('reviewsTitle')}</h2>
        <p>{t('reviewsText')}</p>
        <a
          className="text-link dark"
          href="https://g.page/salondanielalcaraz"
          target="_blank"
          rel="noreferrer"
        >
          {t('reviewsLink')}
          <ArrowUpRight size={18} />
        </a>
      </section>
      <section className="contact-section section-shell" id="contacto">
        <div className="contact-title reveal">
          <p className="eyebrow">{t('contactLabel')}</p>
          <h2>{t('contactTitle')}</h2>
          <Link to="/reservar" className="button">
            {t('book')}
            <ArrowUpRight size={18} />
          </Link>
        </div>
        <div className="contact-details reveal">
          <div>
            <h3>{t('location')}</h3>
            <p>
              {t('address')}
              <br />
              {t('town')}
            </p>
            <a
              href="https://g.page/salondanielalcaraz"
              target="_blank"
              rel="noreferrer"
              className="text-link dark"
            >
              {t('map')}
              <ArrowUpRight size={16} />
            </a>
          </div>
          <div>
            <h3>{t('hours')}</h3>
            <dl className="hours-list">
              <div>
                <dt>{t('tueWed')}</dt>
                <dd>09–13 / 15–20</dd>
              </div>
              <div>
                <dt>{t('thuFri')}</dt>
                <dd>09–20</dd>
              </div>
              <div>
                <dt>{t('saturday')}</dt>
                <dd>09–14</dd>
              </div>
            </dl>
            <p className="fine-print">{t('closed')}</p>
          </div>
          <div>
            <h3>{t('phone')}</h3>
            <p>938 31 49 58</p>
            <p className="fine-print">{t('phoneOff')}</p>
            <a
              href="https://www.instagram.com/salon_danielalcaraz/"
              target="_blank"
              rel="noreferrer"
              className="text-link dark"
            >
              {t('instagram')}
              <ArrowUpRight size={16} />
            </a>
          </div>
          <div className="contact-notes">
            <p>{t('provisional')}</p>
            <p>{t('contactExternal')}</p>
          </div>
        </div>
      </section>
      {activePhoto && (
        <Modal title={t(activePhoto.title)} onClose={() => setLightbox(null)} className="lightbox">
          <img
            src={activePhoto.src}
            width={activePhoto.width}
            height={activePhoto.height}
            alt={t(activePhoto.alt)}
          />
          <p>{t(activePhoto.alt)}</p>
          <div className="button-row">
            <button className="button secondary" onClick={() => movePhoto(-1)}>
              {t('back')}
            </button>
            <button className="button secondary" onClick={() => movePhoto(1)}>
              {t('next')}
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
