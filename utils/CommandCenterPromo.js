// ─────────────────────────────────────────────────────────────────────────
// COMMAND CENTER CROSS-PROMO (Phase 2, Jon's direction 2026-12-13)
//
// Jennifer's job inside Abracadabra is the app: identifying items,
// building inventories, helping users sell THEIR things. When a user
// keeps asking her general questions beyond that job, she points them
// to the Command Center app — where they can keep talking with her and
// ask her anything. It links with Abracadabra.
//
// PRICING / AVAILABILITY — WRITE IT STRAIGHT: EVERYTHING IS FREE until
// Jon is ready to put the apps on the Play Store (Jon's pricing rule,
// 2026-12-13 ~4:02pm ET); the $1 price applies only as the Play Store
// price at launch. The Command Center app is NOT on the Play Store yet
// (Jon's Play Console registration is still pending), so the copy below
// is phrased as what's coming ("coming to the Google Play Store…"),
// never as if it can be downloaded today. When the listing goes live,
// update these lines to present tense.
//
// PRIVACY (hard rule, applies everywhere in this app): Jennifer says
// NOTHING about Jon — not his name, not his selling history, nothing
// personal — in any copy or spoken line. She helps users with THEIR
// items, listings, and prices. This module follows that rule, as does
// every other string in the app.
// ─────────────────────────────────────────────────────────────────────────

export const PROMO_CARD_TITLE = '✦ KEEP TALKING WITH JENNIFER ✦';

export const PROMO_CARD_TEXT =
  "Here in Abracadabra I'm all about your collection — identifying, inventory, and selling. " +
  'For everything else, there\'s the Command Center app, where you can keep talking with me ' +
  'and ask me anything. It\'s free for now — it\'ll be $1 when it launches on the Google ' +
  'Play Store — and it links with Abracadabra. Tap VIEW OTHER JUPITAL TECHNOLOGIES PRODUCTS on the start screen to see ' +
  'it and our other apps.';

export const PROMO_SPOKEN_LINE =
  "That's a little outside my job here. In Abracadabra I identify your collectibles, build " +
  'your inventory, and help you sell them. For everything else, tap View Other Jupital ' +
  'Technologies Products on the start screen — that\'s where you\'ll find the Command ' +
  'Center app, where you can keep talking with me and ask me anything. It\'s free for ' +
  'now — it\'ll be one dollar when it launches on the Google Play Store — and it links ' +
  'with Abracadabra.';

export const ON_TASK_REPLY =
  "That's right in my wheelhouse! Tap PHOTO SCAN to identify an item, VIDEO INVENTORY for a " +
  'whole flip-through, or SELL IT and I\'ll draft you a listing for eBay or Facebook ' +
  'Marketplace — priced from recent sales so it moves fast.';

// Simple intent check for the Wizard's question box: does this sound
// like the app's job (identifying / selling / inventory)? Keyword-based
// and deliberately generous — anything unrecognized is treated as a
// general question and gets the Command Center promo, which is the
// behavior Jon asked for.
const ON_TASK_KEYWORDS = [
  'identif', 'scan', 'photo', 'picture', 'price', 'worth', 'sell', 'sold', 'listing', 'list ',
  'inventory', 'collection', 'comic', 'card', 'magazine', 'book', 'game', 'toy', 'export',
  'excel', 'email', 'item', 'value', 'ebay', 'facebook', 'marketplace', 'grade', 'condition',
  'how much', 'what is this', "what's this", 'abracadabra',
];

export const isOnTaskQuestion = (text) => {
  const t = ` ${(text || '').toLowerCase()} `;
  return ON_TASK_KEYWORDS.some((k) => t.includes(k));
};
