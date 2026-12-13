// ─────────────────────────────────────────────────────────────────────────
// EBAY ACCOUNT LINK — SEAM (Phase 2)
//
// Jon's rule for Sell mode: "the user would have to link up their eBay
// ID" before anything posts. Posting to eBay for real means:
//
//   1. An eBay DEVELOPER APP registered by Jon (developer.ebay.com),
//      which issues a client ID/secret. The secret must NEVER ship in
//      the app bundle — the token exchange belongs on a small backend
//      or via eBay's app-redirect OAuth flow with a public client.
//   2. The user signs in with eBay (OAuth 2.0 authorization-code flow)
//      and grants the app Sell permissions.
//   3. The returned tokens live in on-device secure storage
//      (expo-secure-store), refreshed as needed.
//   4. Posting = eBay Sell API (Inventory API: create inventory item →
//      create offer → publish offer), called with the user's token.
//
// NONE of that exists yet — there are no eBay developer credentials and
// no backend in this project. This module is the seam the UI checks:
//
//   isEbayLinked() stays false in this build, so the Sell review
//   screen's POST button stays honestly disabled, and the EbayLink
//   screen explains what linking will involve. When the OAuth flow
//   lands, it calls setEbayAccount() after a successful token exchange
//   and every screen downstream lights up unchanged.
// ─────────────────────────────────────────────────────────────────────────

let linkedAccount = null;

export const getEbayAccount = () => linkedAccount;

export const isEbayLinked = () => linkedAccount !== null;

// Called ONLY by the future OAuth flow, after eBay returns tokens and
// they are stored securely. Never call this with fake data to "test"
// the post button — a listing either really posts or it doesn't.
export const setEbayAccount = (account) => {
  linkedAccount = account;
};

export const clearEbayAccount = () => {
  linkedAccount = null;
};
