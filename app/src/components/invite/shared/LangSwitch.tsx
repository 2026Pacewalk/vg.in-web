'use client';

import { langMeta } from '@/lib/i18n';
import { useLang } from './LangContext';

/**
 * A single toggle between the two languages the couple chose.
 *
 * Deliberately not a dropdown of every language we support: a guest opening
 * this invitation only ever has two on offer, and one tap is the whole
 * interaction. It renders nothing when there is no second language.
 */
export function LangSwitch() {
  const { alt, setLang } = useLang();
  if (!alt) return null;

  const meta = langMeta(alt);

  return (
    <button
      type="button"
      className="lang-switch"
      onClick={() => setLang(alt)}
      lang={alt}
      // The button's own label is in the target language, so state the
      // action in a way that reads correctly to a screen reader either way.
      aria-label={`Switch to ${meta.name}`}
    >
      {meta.native}
    </button>
  );
}
