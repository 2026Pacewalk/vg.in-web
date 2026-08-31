'use client';

import { createContext, useContext, useMemo, useState } from 'react';
import { type Lang, type Translate, langMeta, translator } from '@/lib/i18n';

interface LangValue {
  lang: Lang;
  t: Translate;
  /** BCP-47 tag for Intl formatting — dates and numerals follow the language. */
  locale: string;
  /** The other language on offer, when the couple set one. */
  alt: Lang | null;
  setLang: (l: Lang) => void;
}

const Ctx = createContext<LangValue>({
  lang: 'en',
  t: (s) => s,
  locale: 'en-IN',
  alt: null,
  setLang: () => {},
});

export function LangProvider({
  lang,
  alt = null,
  children,
}: {
  lang: Lang;
  alt?: Lang | null;
  children: React.ReactNode;
}) {
  const [current, setLang] = useState<Lang>(lang);

  const value = useMemo<LangValue>(() => {
    // The couple sets a pair; the switch always offers the half not showing.
    const pair: Lang[] = alt && alt !== lang ? [lang, alt] : [lang];
    return {
      lang: current,
      t: translator(current),
      locale: langMeta(current).locale,
      alt: pair.find((l) => l !== current) ?? null,
      setLang,
    };
  }, [current, alt, lang]);

  // `lang` on the wrapper is not decoration: it tells screen readers which
  // language to pronounce, and the browser which script to shape text with.
  return (
    <Ctx.Provider value={value}>
      <div lang={current} data-script={langMeta(current).script} className="tpl-lang">
        {children}
      </div>
    </Ctx.Provider>
  );
}

/** Translate a chrome string. Falls back to the English source. */
export function useT(): Translate {
  return useContext(Ctx).t;
}

export function useLang(): LangValue {
  return useContext(Ctx);
}
