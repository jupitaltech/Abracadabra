# ABRACADABRA — The Magical Inventory App

**Legal v1**: Scans collectibles + equipment only. No people, medical, or financial automation beyond Stripe.

### Setup
1. `npm install`
2. Copy `.env.example` → `.env` and add your TEST keys
3. `npx expo run:ios` or `npx expo run:android`
4. Test payments with `4242 4242 4242 4242`

### Going Live
1. Swap to `pk_live_...` keys in `.env` on your server only
2. Stripe handles payouts T+2 to your bank automatically
3. Submit to App Store/Play Store

**You own all data + revenue. This repo contains no secrets.**
