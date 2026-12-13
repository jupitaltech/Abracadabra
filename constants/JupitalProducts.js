// ─────────────────────────────────────────────────────────────────────────
// JUPITAL TECHNOLOGIES PRODUCTS — the shared cross-promo list.
//
// STANDING PATTERN (Jon, 2026-12-13): EVERY Jupital Technologies app
// carries the shiny "View Other Jupital Technologies Products" button
// (components/JupitalProductsButton.js) on its first page, opening a
// products screen built from THIS config — so anyone who finds one app
// can discover the rest. To add a product to every app's list, add ONE
// entry here and copy this file + the button + screens/ProductsScreen.js
// into the other app unchanged.
//
// PRICING RULE (Jon, 2026-12-13 ~4:02pm ET, supersedes the earlier
// same-day $1 rule): EVERYTHING IS FREE until Jon is ready to put the
// apps on the Play Store. The $1 price applies only as the Play Store
// price at launch — no app is presented as costing $1 before then.
//
// HONEST STATUS RULE: an entry only gets a live `link` when the product
// is actually reachable there today. Unfinished products are marked
// in-development with a null link — never dress a placeholder up as a
// download.
//
// PRIVACY RULE: products are presented as Jupital Technologies
// products. Nothing personal about anyone appears in this list, ever.
//
// Fields:
//   id          stable key
//   name        display name
//   blurb       one or two sentences (null = not supplied yet)
//   price       display price
//   link        live URL, or null when there isn't one yet
//   status      'current' | 'live' | 'coming-soon' | 'in-development'
//   note        status line shown under the blurb (optional)
//   actionLabel button label for live entries (optional)
// ─────────────────────────────────────────────────────────────────────────

export const CURRENT_APP_ID = 'abracadabra';

export const JUPITAL_PRODUCTS = [
  {
    id: 'abracadabra',
    name: 'ABRACADABRA',
    blurb:
      'This app — point Jennifer at your collectibles and she identifies them, ' +
      'builds your inventory, and drafts your listings.',
    price: 'FREE',
    link: null,
    status: 'current',
    note: 'Free for now — $1 on the Google Play Store at launch.',
  },
  {
    id: 'super-ai-pals',
    name: 'SUPER AI PALS',
    blurb:
      'A whole cast of AI pals to talk with — chat, hang out, and play with ' +
      'Jennifer and her friends, right in your browser.',
    price: 'FREE',
    note: 'Free for now — $1 on the Google Play Store at launch.',
    link: 'https://jupitaltech.github.io/ai-pals/',
    status: 'live',
    actionLabel: 'OPEN SUPER AI PALS →',
  },
  {
    id: 'command-center',
    name: 'COMMAND CENTER',
    blurb:
      "Jennifer Daydream's home app — keep talking with her and ask her " +
      'anything, beyond collectibles. It links with Abracadabra.',
    price: 'FREE',
    link: null,
    status: 'coming-soon',
    note:
      "Coming to the Google Play Store — the listing is a later step, so it " +
      "isn't downloadable there yet. Free until then — $1 on the Play Store at launch.",
  },
  {
    // Jon's game. No blurb or link is on record yet — Jon to supply.
    // Name + price only; do not invent details about the game.
    id: 'escape-from-tartaria',
    name: 'ESCAPE FROM TARTARIA',
    blurb: null,
    price: 'FREE',
    link: null,
    status: 'in-development',
    note: 'In development — more details coming later. Free until Play Store launch — $1 on the Play Store.',
  },
  {
    // Jon's operating system project — in development, coming later.
    id: 'universal-os',
    name: 'UNIVERSAL OS',
    blurb: 'An operating system project from Jupital Technologies.',
    price: 'FREE',
    link: null,
    status: 'in-development',
    note: 'In development — coming later. Free until Play Store launch — $1 on the Play Store.',
  },
];
