// Affiliate / merchant commission configuration — ONE place for every
// merchant ID the app earns commission through. Added 2026-12-13 at Jon's
// direction: every outbound merchant link the app generates is built here,
// so a link can never go out with the wrong tag or a missing one.
//
// RULES:
// - AMAZON_TAG is Jon's documented Amazon Associates tracking ID
//   (from his own deploy scripts). Do NOT substitute any other tag.
// - The other IDs are EMPTY placeholders until Jon completes those programs'
//   sign-ups. Never invent a value. When an ID is empty, the builders below
//   return a plain merchant link that still works — it just earns nothing.

export const AMAZON_TAG = 'abracadabra0a-20'; // Amazon Associates tracking ID — confirmed from Jon's records
export const EBAY_CAMPID = ''; // eBay Partner Network (EPN) campaign ID — awaiting Jon's EPN sign-up
export const WALMART_AFFILIATE_ID = ''; // Walmart Affiliate ID — awaiting Jon's sign-up

// Amazon product-search link for an item title, carrying Jon's tag.
export const amazonSearchUrl = (query) => {
  const base = `https://www.amazon.com/s?k=${encodeURIComponent(query || '')}`;
  return AMAZON_TAG ? `${base}&tag=${AMAZON_TAG}` : base;
};

// Amazon product-page link for a known ASIN, carrying Jon's tag.
export const amazonProductUrl = (asin) => {
  const base = `https://www.amazon.com/dp/${encodeURIComponent(asin || '')}`;
  return AMAZON_TAG ? `${base}?tag=${AMAZON_TAG}` : base;
};

// eBay search link for an item title. With an EPN campaign ID set, the link
// is routed through eBay's rover tracking so the click is credited; without
// one it is a plain eBay search link.
export const ebaySearchUrl = (query) => {
  const search = `https://www.ebay.com/sch/i.html?_nkw=${encodeURIComponent(query || '')}`;
  if (!EBAY_CAMPID) return search;
  return `https://rover.ebay.com/rover/1/711-53200-19255-0/1?campid=${encodeURIComponent(EBAY_CAMPID)}&mpre=${encodeURIComponent(search)}`;
};

// Walmart search link for an item title. Walmart's affiliate program issues
// tracked links through its own network; the ID slot is reserved here and
// the plain search link is returned until Jon's sign-up provides the format.
export const walmartSearchUrl = (query) =>
  `https://www.walmart.com/search?q=${encodeURIComponent(query || '')}`;

export default { AMAZON_TAG, EBAY_CAMPID, WALMART_AFFILIATE_ID, amazonSearchUrl, amazonProductUrl, ebaySearchUrl, walmartSearchUrl };
