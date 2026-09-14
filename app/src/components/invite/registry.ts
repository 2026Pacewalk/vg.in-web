import dynamic from 'next/dynamic';
import type { ComponentType } from 'react';
import type { TemplateProps } from './shared/TemplateProps';

/**
 * Each template is its own component with its own stylesheet and fonts, so
 * they are loaded dynamically — a guest opening one invitation never downloads
 * the other eight designs.
 */
const REGISTRY: Record<string, ComponentType<TemplateProps>> = {
  'royal-lotus': dynamic(() => import('./templates/RoyalLotus').then((m) => m.RoyalLotus)),
  'saat-phere': dynamic(() => import('./templates/SaatPhere').then((m) => m.SaatPhere)),
  'crimson-royale': dynamic(() => import('./templates/CrimsonRoyale').then((m) => m.CrimsonRoyale)),
  'whispering-leaves': dynamic(() => import('./templates/WhisperingLeaves').then((m) => m.WhisperingLeaves)),
  'grand-celebration': dynamic(() => import('./templates/GrandCelebration').then((m) => m.GrandCelebration)),
  'emerald-nikah': dynamic(() => import('./templates/EmeraldNikah').then((m) => m.EmeraldNikah)),
  'anand-karaj': dynamic(() => import('./templates/AnandKaraj').then((m) => m.AnandKaraj)),
  'temple-bells': dynamic(() => import('./templates/TempleBells').then((m) => m.TempleBells)),
  'peacock-blue': dynamic(() => import('./templates/PeacockBlue').then((m) => m.PeacockBlue)),
  'shahi-lavender': dynamic(() => import('./templates/ShahiLavender').then((m) => m.ShahiLavender)),
  'prem-darbar': dynamic(() => import('./templates/PremDarbar').then((m) => m.PremDarbar)),
};

export function getTemplateComponent(slug: string): ComponentType<TemplateProps> | null {
  return REGISTRY[slug] ?? null;
}
