/**
 * Asserts the pricing rules in src/lib/plans.ts.
 *
 *   node --experimental-strip-types scripts/test-plans.ts
 *
 * The app imports through the `@/` alias, which plain Node does not know, so
 * a tiny resolve hook maps `@/x` to `src/x.ts` before plans.ts is loaded.
 */
import assert from 'node:assert/strict';
import { register } from 'node:module';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const SRC = pathToFileURL(path.join(process.cwd(), 'src') + path.sep).href;

const hook = `
export async function resolve(spec, ctx, next) {
  if (spec.startsWith('@/')) return next(${JSON.stringify(SRC)} + spec.slice(2) + '.ts', ctx);
  return next(spec, ctx);
}`;
register('data:text/javascript,' + encodeURIComponent(hook));

const {
  invitationPrice,
  upgradeAmount,
  quote,
  purchaseOffers,
  limitsFor,
} = await import('../src/lib/plans.ts');

const t999 = { priceInr: 999 };
const t1499 = { priceInr: 1499 };
const t2499 = { priceInr: 2499 };
const t3499 = { priceInr: 3499 };

let n = 0;
const check = (name: string, fn: () => void) => {
  fn();
  n++;
  console.log(`  ok  ${name}`);
};

console.log('invitationPrice');
check('Signature is the design price', () => {
  assert.equal(invitationPrice('signature', t999), 999);
  assert.equal(invitationPrice('signature', t1499), 1499);
});
check('Signature is not sold for Royal designs', () => {
  assert.equal(invitationPrice('signature', t2499), null);
  assert.equal(invitationPrice('signature', t3499), null);
});
check('Royal is the higher of plan and design price', () => {
  assert.equal(invitationPrice('royal', t999), 2499);
  assert.equal(invitationPrice('royal', t1499), 2499);
  assert.equal(invitationPrice('royal', t2499), 2499);
  assert.equal(invitationPrice('royal', t3499), 3499);
});
check('Bespoke and unknown plans are not self-served', () => {
  assert.equal(invitationPrice('bespoke', t999), null);
  assert.equal(invitationPrice('platinum', t999), null);
});

console.log('upgradeAmount');
check('charges only the difference', () => {
  assert.equal(upgradeAmount('royal', t1499, 1499, 'signature'), 1000);
  assert.equal(upgradeAmount('royal', t999, 999, 'signature'), 1500);
});
check('an old underpaid order still pays the rest', () => {
  // Before design pricing, a ₹1,499 design was charged ₹999.
  assert.equal(upgradeAmount('royal', t1499, 999, 'signature'), 1500);
});
check('never below zero', () => {
  assert.equal(upgradeAmount('royal', t999, 5000, 'signature'), 0);
});
check('null for the same plan or a downgrade', () => {
  assert.equal(upgradeAmount('signature', t999, 999, 'signature'), null);
  assert.equal(upgradeAmount('royal', t999, 2499, 'royal'), null);
  assert.equal(upgradeAmount('signature', t999, 2499, 'royal'), null);
  assert.equal(upgradeAmount('royal', t999, 5899, 'bespoke'), null);
});
check('with nothing bought it is the full price', () => {
  assert.equal(upgradeAmount('royal', t1499, 0, null), 2499);
  assert.equal(upgradeAmount('signature', t2499, 0, null), null);
});

console.log('quote');
check('first purchase and upgrade', () => {
  assert.deepEqual(quote('signature', t1499, null, 0), {
    ok: true, plan: 'signature', planName: 'Signature', amountInr: 1499, isUpgrade: false,
  });
  assert.deepEqual(quote('royal', t1499, 'signature', 1499), {
    ok: true, plan: 'royal', planName: 'Royal', amountInr: 1000, isUpgrade: true,
  });
});
check('rejects impossible requests', () => {
  assert.equal(quote('signature', t2499, null, 0).ok, false);
  assert.equal(quote('signature', t999, 'signature', 999).ok, false);
  assert.equal(quote('signature', t999, 'royal', 2499).ok, false);
  assert.equal(quote('bespoke', t999, null, 0).ok, false);
  assert.equal(quote('', t999, null, 0).ok, false);
});
check('offers', () => {
  assert.deepEqual(purchaseOffers(t999, null, 0).map((o) => [o.plan, o.amountInr]), [['signature', 999], ['royal', 2499]]);
  assert.deepEqual(purchaseOffers(t2499, null, 0).map((o) => [o.plan, o.amountInr]), [['royal', 2499]]);
  assert.deepEqual(purchaseOffers(t1499, 'signature', 1499).map((o) => [o.plan, o.amountInr]), [['royal', 1000]]);
  assert.deepEqual(purchaseOffers(t1499, 'royal', 2499), []);
});

console.log('limits');
check('Signature is capped, Royal is not', () => {
  assert.equal(limitsFor('signature').maxEvents, 3);
  assert.equal(limitsFor('signature').guestGroups, false);
  assert.equal(limitsFor('royal').maxEvents, Infinity);
  assert.equal(limitsFor('bespoke').csvExport, true);
});

console.log(`\n${n} checks passed.`);
