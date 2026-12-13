import { deriveTitle } from './IdentifyItem';

// ListingDraft — builds a ready-to-review eBay listing draft from a real
// Gemini identification (utils/IdentifyItem.js) plus the app's comps data
// (utils/CompsAPI.js). Everything here is a STARTING POINT the user
// reviews and edits on the Sell review screen — the price especially is
// a suggestion, never a promise. (Note: CompsAPI is still the app's
// placeholder comps source until a real pricing feed lands, so treat
// the suggested number accordingly — the review screen says so too.)
//
// Nothing in this file talks to eBay. Posting is a separate, later step
// behind the account-link seam (utils/EbayAccount.js).

export const EBAY_TITLE_LIMIT = 140; // eBay's current title length cap

const CATEGORY_KEYWORDS = [
  ['Comics', ['comic', 'marvel', 'dc comics', 'issue #', 'graphic novel']],
  ['Cards', ['trading card', 'tcg', 'pokémon', 'pokemon', 'baseball card', 'sports card', 'holo']],
  ['Books', ['book', 'novel', 'hardcover', 'paperback', 'first edition']],
  ['Video Games', ['video game', 'nintendo', 'playstation', 'xbox', 'sega', 'cartridge', 'game disc']],
  ['Toys', ['action figure', 'toy', 'figurine', 'doll']],
  ['Board Games', ['board game']],
  ['Electronics', ['electronic', 'radio', 'camera', 'console']],
  ['Vehicles', ['car', 'truck', 'motorcycle', 'vehicle']],
  ['Tools/Machines', ['tool', 'machine', 'drill']],
  ['D&D Minis', ['miniature', 'dungeons', 'warhammer']],
  ['Arcade Cabs', ['arcade', 'cabinet']],
  ['Slabbed', ['graded', 'slab', 'cgc', 'psa 10', 'bgs']],
];

export const guessCategory = (identificationText) => {
  const t = (identificationText || '').toLowerCase();
  for (const [category, keywords] of CATEGORY_KEYWORDS) {
    if (keywords.some((k) => t.includes(k))) return category;
  }
  return 'Comics'; // the app's flagship category; user can change it
};

const findYear = (text) => {
  const m = (text || '').match(/\b(19|20)\d{2}\b/);
  return m ? m[0] : '';
};

// eBay-style keyword title: the item's name up front, year added when
// known, capped at eBay's title limit.
export const buildListingTitle = (identificationText) => {
  let title = deriveTitle(identificationText, 100);
  const year = findYear(identificationText);
  if (year && !title.includes(year)) title = `${title} ${year}`;
  return title.length > EBAY_TITLE_LIMIT
    ? title.slice(0, EBAY_TITLE_LIMIT).trimEnd()
    : title;
};

export const buildDescription = (identificationText, condition) => {
  return [
    identificationText.trim(),
    '',
    `Condition: ${condition} — please review all photos for the exact condition before buying.`,
    '',
    'Sold as shown in the photos. What you see is what you get.',
    '',
    'Listed with Abracadabra — the magical inventory app. ✨',
  ].join('\n');
};

// ── Jon's pricing rule (2026-12-13) ────────────────────────────────────
// Suggested price = recent SOLD price × 0.9 — deliberately 10% under
// market so items sell fast. "It's a win for everybody": the buyer gets
// a deal, the seller moves the item quickly. Jennifer explains this to
// the user on the Sell review screen, in text and aloud (see
// utils/VoiceReadout.js, speakListingExplanation). The baseline sold
// price stays visible next to the suggestion, and the suggestion is
// always fully editable — it's a starting point, never a lock-in.
export const PRICE_RULE_FACTOR = 0.9;

export const suggestedPriceFromComps = (comps) => {
  if (!comps || comps.lastSold == null) return '';
  return String(Number((comps.lastSold * PRICE_RULE_FACTOR).toFixed(2)));
};

const summarizeComps = (comps) =>
  comps
    ? {
        lastSold: comps.lastSold,
        avg90Day: comps.avg90Day,
        lastSoldDate: comps.lastSoldDate,
        suggestedPrice: suggestedPriceFromComps(comps),
      }
    : null;

// identificationText: Gemini's real identification of the captured photo.
// comps: the object returned by CompsAPI.getComps() (may be null).
// photoUris: the captured photos that will ride along with the listing.
export const buildListingDraft = ({ identificationText, comps, photoUris }) => {
  const condition = 'Used — Good';
  return {
    title: buildListingTitle(identificationText),
    category: guessCategory(identificationText),
    condition,
    description: buildDescription(identificationText, condition),
    // Suggested price per Jon's rule: sold price minus 10% (see above).
    // CompsAPI is still the placeholder comps source until a real feed
    // is wired in — the review screen tells the user to sanity-check.
    price: suggestedPriceFromComps(comps),
    compsSummary: summarizeComps(comps),
    photos: photoUris || [],
    identificationText,
  };
};

export const EBAY_CONDITIONS = ['New', 'Like New', 'Used — Good', 'Used — Acceptable', 'For Parts'];

// ── Facebook Marketplace draft ─────────────────────────────────────────
// Marketplace listings have a DIFFERENT field set from eBay's: no
// shipping fields at all — it's local pickup, so LOCATION is a headline
// field (the city/area buyers see), and the condition list is
// Marketplace's own short set. Jon's design: the listing is based on
// the location the user chooses, tied to the Facebook account they link
// (utils/FacebookAccount.js).
//
// PUBLISHING REALITY (keep straight): Meta offers NO public API for
// third-party apps to post personal Marketplace listings. This draft is
// therefore handed to the user to finish inside Facebook (see the Sell
// review screen's handoff) — never presented as posted by the app.

export const MARKETPLACE_CONDITIONS = ['New', 'Used — Like New', 'Used — Good', 'Used — Fair'];
export const MARKETPLACE_TITLE_LIMIT = 100;

export const buildMarketplaceDraft = ({ identificationText, comps, photoUris }) => {
  const condition = 'Used — Good';
  let title = deriveTitle(identificationText, MARKETPLACE_TITLE_LIMIT);
  const year = findYear(identificationText);
  if (year && !title.includes(year)) title = `${title} ${year}`;
  if (title.length > MARKETPLACE_TITLE_LIMIT) title = title.slice(0, MARKETPLACE_TITLE_LIMIT).trimEnd();
  return {
    title,
    // Same pricing rule as eBay's: sold price minus 10% (see above).
    price: suggestedPriceFromComps(comps),
    compsSummary: summarizeComps(comps),
    condition,
    category: guessCategory(identificationText),
    // Pickup location the user chooses (city/area). Defaults empty —
    // the review screen asks for it; it is never guessed or fabricated.
    location: '',
    description: [
      identificationText.trim(),
      '',
      `Condition: ${condition} — see photos for exact condition.`,
      'Local pickup only. Message me through Marketplace to arrange a meet.',
      '',
      'Listed with Abracadabra — the magical inventory app. ✨',
    ].join('\n'),
    photos: photoUris || [],
    identificationText,
  };
};
