import { PLANS, type TemplateDef } from '@/lib/types';

/**
 * What each plan allows, and what it costs for a given design.
 *
 * PLANS in `types.ts` is the marketing copy; this file is what the server
 * enforces and charges. Keep the two in step when a plan changes.
 *
 * Three pricing rules run through everything below:
 *
 *  1. Signature costs whatever the chosen design costs (₹999 or ₹1,499), and
 *     is not sold at all for Royal designs (₹2,499 and up).
 *  2. Royal costs the Royal plan price, or the design's price if that is
 *     higher.
 *  3. An upgrade charges only the difference from what this invitation has
 *     already paid. Nobody pays twice for the same thing.
 */

export type PlanId = 'signature' | 'royal' | 'bespoke';

export interface PlanLimits {
  maxEvents: number;
  maxPhotos: number;
  /** Separate links per guest segment. */
  guestGroups: boolean;
  passcode: boolean;
  csvExport: boolean;
}

const UNLIMITED = Number.POSITIVE_INFINITY;

export const PLAN_LIMITS: Record<PlanId, PlanLimits> = {
  signature: { maxEvents: 3, maxPhotos: 6, guestGroups: false, passcode: false, csvExport: false },
  royal: { maxEvents: UNLIMITED, maxPhotos: 20, guestGroups: true, passcode: true, csvExport: true },
  bespoke: { maxEvents: UNLIMITED, maxPhotos: 20, guestGroups: true, passcode: true, csvExport: true },
};

/** Short list shown beside the Royal button — what the extra money buys. */
export const ROYAL_EXTRAS = [
  'Unlimited ceremonies',
  'Separate links per guest list',
  'Passcode protection',
  'Up to 20 gallery photos',
  'RSVP export to CSV',
];

const RANK: Record<PlanId, number> = { signature: 1, royal: 2, bespoke: 3 };

export function isPlanId(id: string | null | undefined): id is PlanId {
  return id === 'signature' || id === 'royal' || id === 'bespoke';
}

/** 0 for anything that is not a plan, so "no plan yet" ranks below all of them. */
export function planRank(id: string | null | undefined): number {
  return isPlanId(id) ? RANK[id] : 0;
}

/**
 * Limits for the plan stored on an invitation. An unrecognised value gets
 * Royal, matching the editor's long-standing fallback for rows that predate
 * the plan column.
 */
export function limitsFor(plan: string | null | undefined): PlanLimits {
  return isPlanId(plan) ? PLAN_LIMITS[plan] : PLAN_LIMITS.royal;
}

export function planName(id: string): string {
  return PLANS.find((p) => p.id === id)?.name ?? id;
}

/** The headline plan price from PLANS. */
export function planPriceInr(id: PlanId): number {
  return PLANS.find((p) => p.id === id)?.priceInr ?? 0;
}

/** From this design price up, a template is Royal-only. */
export const ROYAL_ONLY_FROM_INR = planPriceInr('royal');

/**
 * Full price of a plan for one design, or null when that combination is not
 * sold online (Signature on a Royal design, or Bespoke, which is quoted).
 */
export function invitationPrice(
  planId: string,
  template: Pick<TemplateDef, 'priceInr'>,
): number | null {
  if (planId === 'signature') {
    return template.priceInr >= ROYAL_ONLY_FROM_INR ? null : template.priceInr;
  }
  if (planId === 'royal') return Math.max(planPriceInr('royal'), template.priceInr);
  return null;
}

/**
 * What moving to `targetPlan` costs, given what this invitation has already
 * paid. `currentPlan` is the plan already bought (null when nothing is).
 * Null when the move is not possible: already on that plan or higher, or the
 * target is not sold for this design.
 */
export function upgradeAmount(
  targetPlan: string,
  template: Pick<TemplateDef, 'priceInr'>,
  alreadyPaidInr: number,
  currentPlan: string | null = null,
): number | null {
  if (currentPlan && planRank(currentPlan) >= planRank(targetPlan)) return null;
  const price = invitationPrice(targetPlan, template);
  if (price === null) return null;
  return Math.max(0, price - Math.max(0, alreadyPaidInr));
}

export type Quote =
  | { ok: true; plan: PlanId; planName: string; amountInr: number; isUpgrade: boolean }
  | { ok: false; error: string };

/**
 * The one answer to "what does this cost?", used by checkout and by the
 * editor so the button and the charge can never disagree.
 */
export function quote(
  targetPlan: string,
  template: Pick<TemplateDef, 'priceInr'>,
  paidPlan: string | null,
  alreadyPaidInr: number,
): Quote {
  if (targetPlan === 'bespoke') {
    return { ok: false, error: 'Bespoke is quoted for each couple. Please contact us.' };
  }
  if (!isPlanId(targetPlan)) {
    return { ok: false, error: 'That plan is not available to buy online.' };
  }

  const name = planName(targetPlan);

  if (paidPlan) {
    if (planRank(paidPlan) === planRank(targetPlan)) {
      return { ok: false, error: `This invitation is already on ${name}.` };
    }
    if (planRank(paidPlan) > planRank(targetPlan)) {
      return {
        ok: false,
        error: `This invitation is already on ${planName(paidPlan)}, which includes everything in ${name}.`,
      };
    }
  }

  if (invitationPrice(targetPlan, template) === null) {
    return {
      ok: false,
      error: `This is a Royal design, so it is not available on ${name}. Please choose Royal.`,
    };
  }

  const amountInr = paidPlan
    ? upgradeAmount(targetPlan, template, alreadyPaidInr, paidPlan)
    : invitationPrice(targetPlan, template);

  if (amountInr === null) return { ok: false, error: 'That plan is not available to buy online.' };
  return { ok: true, plan: targetPlan, planName: name, amountInr, isUpgrade: Boolean(paidPlan) };
}

/** Everything this invitation can buy right now, cheapest first. */
export function purchaseOffers(
  template: Pick<TemplateDef, 'priceInr'>,
  paidPlan: string | null,
  alreadyPaidInr: number,
) {
  const offers: Extract<Quote, { ok: true }>[] = [];
  for (const id of ['signature', 'royal'] as const) {
    const q = quote(id, template, paidPlan, alreadyPaidInr);
    if (q.ok) offers.push(q);
  }
  return offers;
}

export type Offer = ReturnType<typeof purchaseOffers>[number];
