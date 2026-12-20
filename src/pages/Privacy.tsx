import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useI18n } from '../i18n/context';
export default function Privacy() {
  const { t } = useI18n();
  return (
    <article className="legal-page section-shell">
      <p className="eyebrow">{t('demoShort')}</p>
      <h1>{t('privacyTitle')}</h1>
      <p className="lead">{t('privacyIntro')}</p>
      <h2>{t('privacy')}</h2>
      <p>{t('privacyBody')}</p>
      <h2 id="legal">{t('legal')}</h2>
      <p>{t('legalBody')}</p>
      <h2 id="cookies">{t('cookies')}</h2>
      <p>{t('cookiesBody')}</p>
      <h2>{t('unavailableProduction')}</h2>
      <p>{t('productionBody')}</p>
      <Link className="text-link dark" to="/">
        <ArrowLeft size={16} />
        {t('finish')}
      </Link>
    </article>
  );
}
