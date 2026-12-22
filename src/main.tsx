import { StrictMode, lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import '@fontsource/cormorant-garamond/latin-400.css';
import '@fontsource/cormorant-garamond/latin-400-italic.css';
import '@fontsource/cormorant-garamond/latin-500.css';
import '@fontsource/manrope/latin-400.css';
import '@fontsource/manrope/latin-500.css';
import '@fontsource/manrope/latin-600.css';
import { LanguageProvider, useI18n } from './i18n/context';
import { DemoProvider } from './features/booking/DemoProvider';
import { Layout } from './components/Layout';
import Home from './pages/Home';
import './styles/global.css';
import './styles/responsive.css';

// Every new opening or reload of the landing starts at its cover.
// Section anchors remain available once the visitor is navigating within the site.
window.history.scrollRestoration = 'manual';
const appBasePath = import.meta.env.BASE_URL;
const appRootPath = appBasePath.endsWith('/') ? appBasePath : `${appBasePath}/`;
if (
  window.location.pathname === appRootPath ||
  window.location.pathname === appRootPath.slice(0, -1)
) {
  window.history.replaceState(window.history.state, '', `${appRootPath}${window.location.search}`);
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
}

const Booking = lazy(() => import('./features/booking/BookingPage'));
const Agenda = lazy(() => import('./features/agenda/AgendaPage'));
const Privacy = lazy(() => import('./pages/Privacy'));
// eslint-disable-next-line react-refresh/only-export-components
function BookingRoute() {
  const location = useLocation();
  return <Booking key={location.search} />;
}
// Entry point owns the small fallback page.
// eslint-disable-next-line react-refresh/only-export-components
function NotFound() {
  const { t } = useI18n();
  return (
    <div className="standalone-message">
      <h1>{t('notFound')}</h1>
      <Link to="/" className="button">
        {t('finish')}
      </Link>
    </div>
  );
}
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LanguageProvider>
      <DemoProvider>
        <BrowserRouter basename={appBasePath}>
          <Suspense
            fallback={
              <div className="page-loading" aria-busy="true">
                <span />
              </div>
            }
          >
            <Routes>
              <Route element={<Layout />}>
                <Route index element={<Home />} />
                <Route path="reservar" element={<BookingRoute />} />
                <Route path="demo/agenda" element={<Agenda />} />
                <Route path="privacidad" element={<Privacy />} />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </Suspense>
        </BrowserRouter>
      </DemoProvider>
    </LanguageProvider>
  </StrictMode>,
);
