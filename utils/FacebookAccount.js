// ─────────────────────────────────────────────────────────────────────────
// FACEBOOK ACCOUNT LINK — SEAM (Phase 2)
//
// Sell mode's second destination is Facebook Marketplace. Jon's design:
// the user links their Facebook account, and the listing's location is
// based on the area tied to that account.
//
// THE HARD FACT (do not paper over): Meta offers NO public API for
// third-party apps to post personal Facebook Marketplace listings.
// There is no OAuth scope or Sell-style API an app like this can call
// to publish a Marketplace listing on a user's behalf. So unlike eBay
// (where OAuth + the Sell API is a real, remaining integration), the
// Marketplace publish step is a HANDOFF by design:
//
//   Abracadabra prepares the complete listing (title, price, condition,
//   location, description, photos) and hands it to the user — via the
//   system share sheet / copy-ready fields — to finish inside the
//   Facebook app, where Marketplace's own listing form lives.
//
// This module mirrors utils/EbayAccount.js so the UI treats both
// destinations the same way, but isLinkedFacebook() can only become
// true if Meta ever grants commerce permissions / API access to the
// app (a Meta app review outcome, not a code change). Until then the
// Marketplace "post" action stays labeled as the handoff it is.
// ─────────────────────────────────────────────────────────────────────────

let linkedAccount = null;

export const getFacebookAccount = () => linkedAccount;

export const isFacebookLinked = () => linkedAccount !== null;

// Reserved for a future Meta-granted login/permissions flow. Nothing in
// this build calls it — see the header: there is currently no Meta API
// path that would make linking meaningful for Marketplace posting.
export const setFacebookAccount = (account) => {
  linkedAccount = account;
};

export const clearFacebookAccount = () => {
  linkedAccount = null;
};
