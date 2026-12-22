import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { ArrowUpRight, ArrowRight, Menu, Leaf } from 'lucide-react';
import { useI18n } from '../i18n/context';
import { useDemo } from '../features/booking/DemoProvider';
import { Modal } from './Modal';
const nav = [
  ['salon', 'salon'],
  ['services', 'servicios'],
  ['philosophy', 'filosofia'],
  ['gallery', 'galeria'],
  ['contact', 'contacto'],
] as const;
const publicAsset = (path: string) => `${import.meta.env.BASE_URL}${path}`;
export function Layout() {
  const { t, lang, setLang } = useI18n(),
    { warning } = useDemo(),
    location = useLocation(),
    [menu, setMenu] = useState(false),
    [scrolled, setScrolled] = useState(window.scrollY > 40);
  const home = location.pathname === '/';
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => {
    setMenu(false);
    if (location.hash) {
      requestAnimationFrame(() =>
        document.getElementById(location.hash.slice(1))?.scrollIntoView(),
      );
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  }, [location.pathname, location.hash, location.key]);
  useEffect(() => {
    const resize = () => {
      if (window.innerWidth > 1080) setMenu(false);
    };
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);
  return (
    <>
      <a className="skip-link" href="#main">
        {t('skip')}
      </a>
      <div className="demo-ribbon">
        <span className="demo-dot" />
        {t('demo')}
        <span className="ribbon-detail">{t('noReal')}</span>
        <Link to="/demo/agenda">
          {t('agenda')} <ArrowUpRight size={12} />
        </Link>
      </div>
      <header className={`header ${!home || scrolled ? 'solid' : ''}`}>
        <Link to="/" className="brand" aria-label="Salón Daniel Alcaraz">
          <img
            src={publicAsset(`images/logo-${!home || scrolled ? 'dark' : 'light'}.png`)}
            width="48"
            height="41"
            alt=""
          />
          <span>
            DANIEL ALCARAZ<small>{lang === 'es' ? 'ASESOR DE IMAGEN' : 'ASSESSOR D’IMATGE'}</small>
          </span>
        </Link>
        <nav className="desktop-nav" aria-label={t('menu')}>
          {nav.map(([key, id]) => (
            <Link key={id} to={`/#${id}`}>
              {t(key)}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <div className="language-switch" aria-label={lang === 'es' ? 'Idioma' : 'Llengua'}>
            <button onClick={() => setLang('es')} aria-pressed={lang === 'es'} lang="es">
              ES
            </button>
            <span>/</span>
            <button onClick={() => setLang('ca')} aria-pressed={lang === 'ca'} lang="ca">
              CA
            </button>
          </div>
          <Link className="button nav-book" to="/reservar">
            {t('book')}
            <ArrowUpRight size={16} />
          </Link>
          <button
            className="icon-button mobile-menu"
            onClick={() => setMenu(true)}
            aria-label={t('menu')}
            aria-expanded={menu}
          >
            <Menu />
          </button>
        </div>
      </header>
      {menu && (
        <Modal title={t('menu')} className="menu-modal" onClose={() => setMenu(false)}>
          <nav aria-label={t('menu')}>
            {nav.map(([key, id], i) => (
              <Link key={id} to={`/#${id}`} onClick={() => setMenu(false)}>
                <small>0{i + 1}</small>
                {t(key)}
                <ArrowUpRight />
              </Link>
            ))}
            <Link to="/reservar" onClick={() => setMenu(false)}>
              {t('book')}
              <ArrowUpRight />
            </Link>
            <Link to="/demo/agenda" onClick={() => setMenu(false)}>
              {t('agenda')}
            </Link>
          </nav>
        </Modal>
      )}
      <main id="main" tabIndex={-1}>
        {warning && (
          <div className="storage-warning" role="status">
            {t('storageWarning')}
          </div>
        )}
        <Outlet />
      </main>
      <footer className="footer">
        <div className="footer-top">
          <Link to="/" className="brand">
            <img src={publicAsset('images/logo-light.png')} width="48" height="41" alt="" />
            <span>
              DANIEL ALCARAZ<small>{t('footerLine')}</small>
            </span>
          </Link>
          <p>{t('footerPrivate')}</p>
          <Leaf size={32} strokeWidth={1} />
        </div>
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} · {t('rights')}
          </span>
          <nav>
            <Link to="/privacidad">{t('privacy')}</Link>
            <Link to="/privacidad#legal">{t('legal')}</Link>
            <Link to="/privacidad#cookies">{t('cookies')}</Link>
            <Link to="/demo/agenda">{t('agenda')}</Link>
          </nav>
          <span>
            {lang === 'es' ? 'Propuesta' : 'Proposta'} / <b>roblanz</b>
          </span>
        </div>
      </footer>
      {home && (
        <Link className="mobile-book button" to="/reservar">
          {t('book')}
          <ArrowRight size={18} />
        </Link>
      )}
    </>
  );
}
