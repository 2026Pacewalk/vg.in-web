import Link from 'next/link';
import '@/styles/passcode.css';
import { translator, type Lang } from '@/lib/i18n';

/**
 * Shown in place of an invitation some months after the celebration. Like the
 * passcode gate it is deliberately neutral — no names, dates or photos — so
 * an old link forwarded around reveals nothing about the family.
 */
export function CelebrationPassed({ lang = 'en' }: { lang?: Lang }) {
  const t = translator(lang);

  return (
    <div className="pass" lang={lang}>
      <div className="pass__card">
        <p className="pass__eyebrow">{t('With gratitude')}</p>
        <h1 className="pass__names">{t('This celebration has passed')}</h1>
        <p className="pass__hint">
          {t('Thank you for the blessings. This invitation is now kept private for the family.')}
        </p>
        <Link className="pass__btn" href="/">
          {t('Visit VideoGiri')}
        </Link>
      </div>
    </div>
  );
}
