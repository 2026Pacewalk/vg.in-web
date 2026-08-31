import { Noto_Serif_Devanagari, Noto_Serif_Gurmukhi, Noto_Serif_Tamil } from 'next/font/google';

/**
 * Fonts for the non-Latin scripts.
 *
 * The eight templates each pick their own Latin display face — Marcellus,
 * Cinzel, Fraunces and so on — and none of those carry Devanagari, Gurmukhi
 * or Tamil glyphs. Rather than replace a template's typography wholesale when
 * the language changes, these are appended *after* the template font in every
 * stack, so the browser takes Latin glyphs from the design's own face and
 * Indic glyphs from Noto. The template keeps its character either way.
 *
 * `preload: false` matters: an English invitation is the common case, and it
 * must not pay to download three scripts it will never draw.
 */
const deva = Noto_Serif_Devanagari({
  weight: ['400', '600'],
  subsets: ['devanagari'],
  variable: '--font-noto-deva',
  display: 'swap',
  preload: false,
});

const guru = Noto_Serif_Gurmukhi({
  weight: ['400', '600'],
  subsets: ['gurmukhi'],
  variable: '--font-noto-guru',
  display: 'swap',
  preload: false,
});

const taml = Noto_Serif_Tamil({
  weight: ['400', '600'],
  subsets: ['tamil'],
  variable: '--font-noto-taml',
  display: 'swap',
  preload: false,
});

/** Class names that define the script font variables. */
export const scriptFontClasses = `${deva.variable} ${guru.variable} ${taml.variable}`;
