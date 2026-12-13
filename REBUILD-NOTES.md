# Abracadabra — Phase 1 Rebuild Notes

Built 2026-12-13 from `~/workspace/abracadabra/repo-copy/` (the Dec 10, 2026 audit
download of gammarayzx/PriceGuide), following AUDIT.md section (e), Phase 1 only.
No Phase 2 features, no backend, no real payments were added.

## What this tree is

The canonical project structure restored from the 25 flat
`App-for-cataloging-collectibles*` fragments (all 25 excluded here; their
canonical contents were homed per the audit map):

- `App.js` — canonical 5-tab entry (unchanged from repo)
- `screens/` — HomeScreen, CollectionScreen, ScanEverything, WizardScreen,
  PricingScreen (canonical copies from the repo's `screens/`)
- `constants/Colors.js` ← fragment `App-for-cataloging-collectibles.js`
- `constants/Categories.js` ← fragment `…(1).js`
- `components/LogoHeader.js` ← fragment `…(10).js` (identical to `…(14).js`)
- `components/ItemCard.js` ← fragment `…(11).js` (identical to `…(7).js`)
- `utils/StripeCheckout.js` ← fragment `…(2).js` (placeholder checkout; test-mode
  scaffolding only, exactly as audited — no backend exists)
- `utils/ExportUtils.js` ← fragment `…(4).js` (identical to `…(5).js`)
- `utils/CompsAPI.js` ← fragment `…(8).js` (mock comps, as audited)
- Superseded fragments NOT carried over: the old 3-tab App variant
  (`… (2).js` with space), the old legacy-camera scanner variant (`…(6).js`),
  the root duplicates of Collection/Pricing screens (`…(3)/(12)/(9)/(13).js`),
  the .sh/.txt/.md scraps, and the standalone web prototype .html.
- Secret-named files (`stripe_backup_code*.txt`) were never downloaded and are
  NOT in this tree.

## Fixes applied (Phase 1 list from the audit)

1. `components/TabIcons.js` RESTORED (was lost; App.js imports HomeIcon,
   ScanIcon, WizardIcon from it). Initially recreated by hand in App.js's
   inline-icon style, then replaced with the ORIGINAL: Jon's May 2026 build
   conversation (drive-copy/Abracadabra.txt) contains the conversation's own
   "fixed" TabIcons.js — animated icons (pulsing/rotating scan icon, glowing
   wizard icon with sunglasses) written to repair the malformed SVG path
   that had been crashing the app on startup. That version is what is in
   this tree now.
2. Added `app.json` (name Abracadabra, slug abracadabra-app, SDK 54,
   expo-camera plugin with camera-permission text, icon/splash wired to
   `assets/`), `babel.config.js` (babel-preset-expo + react-native-dotenv for
   `@env`), `eas.json` (development/preview/production profiles; preview
   builds an APK for sideload testing).
3. Added `.env.example` — placeholder names only (GEMINI_API_KEY + the Stripe/
   eBay/TCGplayer/CovrPrice names from the repo's own .env template fragment).
   No real values anywhere in this tree.
4. `.gitignore` now includes `.env` and `.env*.local` (the repo's did not).
5. HomeScreen: SCAN button route fixed `'ScanEverything'` → `'Scan'` (the tab
   is registered as `Scan`; the button previously dead-ended). HomeScreen was
   then redesigned the same day per Jon's mode-choice direction — see the
   Home/routes section below.
6. CollectionScreen: default export renamed `HomeScreen` → `CollectionScreen`
   (copy-paste leftover). The screen is still the Phase 1 placeholder/landing
   page — a real collection list is Phase 2, per the audit.
7. package.json: `expo-file-system` aligned `^55.0.19` → `~19.0.0` (SDK 54
   line); added `xlsx ^0.18.5` and `expo-sharing ~14.0.0` (used by
   utils/ExportUtils.js, previously missing); removed the yarn 4
   `packageManager` field — npm is the single tool, `package-lock.json` is the
   one lockfile.
8. LICENSE updated to the repo's current HEAD version (Dec 11, 2026
   "all rights reserved", 304 B — the local repo-copy still had the old
   Unlicense text).

## Assets — Jon's real logo art (from Drive)

`assets/logo-3cards.png` is Jon's actual logo — the neon three-cards
"ABRACADABRA — THE MAGICAL INVENTORY APP!" art (815×575) — retrieved from
Google Drive (`drive-copy/logo.png`, a Drive-only variant of the repo art)
and converted to PNG. `assets/icon.png` is the same art fitted onto a
1024×1024 deep-space canvas. (An earlier generated placeholder stood in
until the Drive copy arrived; it has been replaced.) LogoHeader renders
`assets/logo-3cards.png` at 200×60 contain.

## Home screen & routes — two capture modes (Jon, 2026-12-13)

Home is now the mode choice, replacing the old SCAN ANYTHING / MY
COLLECTION buttons (Collection remains on the tab bar):

- **SINGLE ITEM** → route `'Scan'` — the existing ScanEverything camera
  flow: one photo → Wizard identification.
- **VIDEO INVENTORY** → route `'VideoInventory'` — new screen
  `screens/VideoInventoryScreen.js`, registered in App.js with a null
  tab-bar button so the designed 5-tab bar is unchanged; Home's buttons
  are how you reach it. The screen is the Phase 1 capture-flow skeleton:
  working category multi-select (the 12 CATEGORIES from
  constants/Categories.js, defaulting to Comics / Cards / Magazines —
  "what it should look for"), plus START VIDEO INVENTORY and IMPORT A
  VIDEO buttons that call utils/FlipThroughPipeline.js. Those internals
  are Phase 2 stubs: pressing a button shows a plain status saying the
  detection pipeline isn't built yet and confirming the chosen
  categories. No fake scans, no invented results.
- **Button styling:** both Home buttons (and the Video Inventory start
  button) use the Command Center's gold arcade Press Enter look adapted
  to the black/cyan theme — chunky 3px gold (or cyan on the alternate)
  borders, dark card body, 900-weight letter-spaced labels, and a
  cross-colored glow shadow (cyan glow on the gold button, gold on the
  cyan one).

## Reference design — the flip-through flow (Jon confirmed 2026-12-13)

The version Jon remembers as "looking good" is the one built around the
**video flip-through flow** from the original build conversation
(drive-copy/Abracadabra.txt, lines 1–150 and throughout): record flipping
through comics/cards/magazines → detect each item as it enters frame →
identify it → inventory list → Excel export ("Shazam for collectibles").

**Divergence, flagged plainly:** repo HEAD (and therefore this Phase 1
tree's working flow) is a LATER, different design — a single photo taken
in the Scan tab, handed to the Wizard for a free-text Gemini identification
shown as a chat bubble. No video, no per-item detection, no inventory, and
the Excel export util is not wired to any results. The flip-through design
was only ever implemented in the standalone web prototype
(`App-for-cataloging-collectibles.html`, not part of the RN project), and
even there the identification step was simulated; the conversation's
production design (FFmpeg.wasm frame extraction, detection model,
CovrPrice/TCGPlayer/eBay pricing) was never built in either codebase. No
React Native video code exists in the conversation at all — the RN line
pivoted to single-photo early.

**Phase split (explicit):** the flip-through pipeline itself is **Phase 2
work** and is NOT built here. What Phase 1 does is structure the tree so
it slots in as the Scan path:

- `utils/FlipThroughPipeline.js` — NEW interface module fixing the
  pipeline's stages and seams (captureVideo / importVideo → extractFrames
  → detectItems with dedupe → identifyItem → inventory). Every function
  currently throws a plain "Phase 2 — not implemented" error; nothing
  fakes a result.
- Identification per item reuses the Wizard's existing Gemini call
  (screens/WizardScreen.js) — it already identifies a single image; the
  pipeline feeds it many.
- The inventory-list UI pattern already exists in embryo: the old scanner
  variant's category-tabs + results list (conversation + repo fragment
  (6).js) and components/ItemCard.js.
- The export leg already exists and is homed: utils/ExportUtils.js
  (exportToExcel, xlsx + expo-sharing) — the flip-through inventory feeds
  it the same { category: [items] } shape it already accepts.

## Affiliate wiring (added 2026-12-13, Jon's direction)

- `constants/AffiliateConfig.js` is the single home for merchant IDs:
  `AMAZON_TAG = 'abracadabra0a-20'` (Jon's documented Amazon Associates
  tracking ID), `EBAY_CAMPID = ''` and `WALMART_AFFILIATE_ID = ''` (empty
  placeholders until Jon completes those sign-ups — never invented).
- Link paths now carrying the tag: `utils/CompsAPI.js` getComps() returns
  `amazonLink`/`ebayLink` built ONLY through AffiliateConfig — every Amazon
  link carries `tag=abracadabra0a-20`; eBay links route through rover
  tracking with the campaign ID once one is set, and are plain working
  eBay search links until then. `components/ItemCard.js` renders those
  links (Amazon / eBay) on item cards when present.
- Before this change the app generated NO merchant links at all (only a
  Wikipedia link, which is unchanged); Categories.js holds eBay field maps
  only, no URLs. The affiliate-programs research sits at
  `~/workspace/abracadabra/affiliate-programs-report.md`.

## Verification (2026-12-13, this machine)

- `npm install` — success, 732 packages, no errors.
- Babel transform of all 15 JS files with babel-preset-expo — all parse/compile.
- `npx expo config` — resolves cleanly, SDK 54.0.0, camera plugin applied.
- Import-resolution pass over every source file — ALL relative imports,
  package imports, and the `../assets/logo-3cards.png` require resolve;
  `@env` resolves via react-native-dotenv (needs a local `.env` copied from
  `.env.example` at run time; `.env` is gitignored and intentionally absent).
- `npx expo export --platform android` — SUCCESS: Metro produced the Android
  Hermes bundle (AppEntry-*.hbc, 2.49 MB). This proves the project bundles
  end-to-end. (A throwaway placeholder `.env` was used for this test and
  deleted afterward.)
- Installed versions confirm the alignment: expo-file-system 19.0.22,
  expo-sharing 14.0.8, xlsx 0.18.5.
- NOT done: no on-device run (Expo Go / dev build on Jon's phone) — that is
  the audit's Phase 1 gate and needs Jon's phone. The app has not been
  claimed "running" beyond the successful bundle export above.

## Push readiness (NOT pushed — Jon approves first)

Nothing has been pushed anywhere. To publish: create/push this tree (minus
`node_modules/`, which is gitignored) as the new content of the chosen repo.
Open decisions for Jon (see the Dec 13 report): which repo is canonical going
forward (PriceGuide public vs Abracadabra private vs a fresh repo), and the
`stripe_backup_code*.txt` deletion + Stripe rotation — note a normal push
does NOT remove those files from git history; a fresh repo or a history
purge is the clean route, per the audit.

---

## Phase 2 — Experience build (Dec 13, 2026)

Built on top of the Phase 1 tree, per Jon's direction on the Dec 13
afternoon call. Nothing pushed to GitHub. **Repo decision (Jon): publish
this rebuild to his EXISTING Abracadabra repo ("use the old repo") after
this pass — the push is a separate step, not done here.** The
`stripe_backup_code*.txt` history issue from the Phase 1 audit stays
flagged for Jon separately; a normal push does not purge git history.

### Start screen (screens/HomeScreen.js)

- **Intro:** on app open, the neon logo (assets/logo-3cards.png) pulses
  (scale + cyan glow loop) while Jennifer says "Abracadabra" in a
  sing-song line via `speakIntroLine()` in utils/VoiceReadout.js.
  Plays once per app open, auto-hands over after ~2.4s, and tapping
  anywhere skips it. Repeat entries are never blocked.
- **Mode buttons pop out** one after another (staggered springs):
  PHOTO SCAN, VIDEO INVENTORY, SELL IT — and, fourth, the shiny Jupital
  products button (below).
- Jennifer's canon portrait (assets/jennifer.jpg, copied from the
  Command Center artifact's canon art, itself based on the "Jennifer
  Daydreams" album cover) sits under the logo.
- **© 2026 Jupital Technologies** in a glowing pill at the bottom,
  matching the Command Center title screen.

### Transformation + Jennifer's-eye camera

- Picking any mode runs components/TransformSequence.js (RN Animated:
  charge/glow → morph to the canon starfighter, assets/
  jennifer-starfighter.jpg → portal ring/flash/zoom), Guardian
  Legend-style, then navigates to that mode's camera. Same sequence for
  all three modes.
- Camera screens are first-person — "through Jennifer's eyes": live
  camera with components/TargetingReticle.js centered; the reticle is
  cyan while searching and lights gold on lock; the capture button
  highlights when locked.
- **PLACEHOLDER SEAM — the detector is not real.** The reticle is
  driven by `createDetectionPreview()` in utils/FlipThroughPipeline.js,
  a clearly-labeled preview that cycles searching/locked on timers and
  recognizes NOTHING. The photo screen captions it "Targeting preview."
  Real identification happens only in the Wizard's Gemini call on
  captured photos (utils/IdentifyItem.js — gemini-2.0-flash, the Phase 1
  call factored out unchanged, same `@env` key pattern).

### Photo Scan / Video Inventory

- Photo Scan (screens/ScanEverything.js): multi-photo accumulation
  (the first mode covers single AND multiple item photos), then
  IDENTIFY hands the photos to the Wizard.
- Video Inventory (screens/VideoInventoryScreen.js): same POV treatment
  over the Phase 1 skeleton — category picker + POV panel with reticle
  and a plain in-app Phase 2 note. Its recorder/detector functions in
  FlipThroughPipeline remain stubs that throw "Phase 2 — not
  implemented."

### Wizard = Jennifer Daydream

- screens/WizardScreen.js: the helper persona is Jennifer Daydream
  (canon header art, Jennifer greeting). She accumulates identified
  items, takes follow-up questions, and routes finished work to Results.
- **Command Center cross-promo** (utils/CommandCenterPromo.js): an
  off-task question (simple keyword intent check) gets Jennifer's promo
  — on-screen card + spoken line — pointing to the VIEW OTHER JUPITAL
  TECHNOLOGIES PRODUCTS button on the start screen, where the Command
  Center entry lives. Copy is phrased as a plan ("coming to the Google
  Play Store for $1") because **the Command Center app is NOT on the
  Play Store yet and the Play Console registration is still pending**.
  Never rewrite this copy to claim it's live there today.

### Results delivery (screens/ResultsScreen.js)

Jennifer asks: "Want me to email this to you as an Excel file?"
- **EMAIL:** builds the real .xlsx via ExportUtils.buildExcelFile()
  and attaches it with expo-mail-composer. If mail isn't available on
  the device, it falls back to the system share sheet and says so
  on-screen.
- **JUST SHOW ME:** lists the items on screen (ItemCard) and reads the
  list aloud in order via utils/VoiceReadout.js.
- **VOICE — PLACEHOLDER:** all spoken lines (intro, results readout,
  listing explanation, promo) use the device TTS through
  utils/VoiceReadout.js, standing in for Jennifer's recorded voice.
  Her real voice clips are a separate asset step; swapping them in
  means changing that one module. ElevenLabs speech-to-speech singing
  conversion is NOT used anywhere (Jon banned that route).

### Sell mode (third mode)

- screens/SellScreen.js: same transform → Jennifer-eye camera.
  BUILD MY LISTING runs the real Gemini identification + CompsAPI,
  then the destination chooser: **eBay | Facebook Marketplace**.
- **Pricing rule (implemented in utils/ListingDraft.js):** suggested
  price = recent SOLD price × 0.9 (`PRICE_RULE_FACTOR`), deliberately
  under market so items sell fast. The sold-price baseline stays
  visible; the price is fully editable. Jennifer explains the rule in
  an on-screen bubble on the review screen and aloud
  (VoiceReadout.speakListingExplanation) — priced 10% under recent
  sold prices on purpose, a win for everybody.
- **eBay draft:** keyword title (≤140 chars), suggested category, eBay
  condition set, description built from the identification, photos
  attached. Review/edit on screens/SellReviewScreen.js.
- **Marketplace draft:** Marketplace condition set, NO shipping fields,
  prominent user-chosen LOCATION field, title ≤100 chars.
- **Account seams — posting is NOT live, and the app says so:**
  utils/EbayAccount.js / utils/FacebookAccount.js, with
  screens/EbayLinkScreen.js / screens/FacebookLinkScreen.js explaining
  linking honestly. eBay posting needs Jon's eBay developer app
  credentials + OAuth + the Sell API — the POST button stays disabled
  until an account is linked; there are no fake "Listed!" states and
  no imitation sign-in pages. **Meta offers no public API for
  third-party posting of personal Marketplace listings**, so
  Marketplace is a handoff: the app prepares the complete listing and
  hands it off via the share sheet ("FINISH IN FACEBOOK →"), labeled
  pending Meta commerce permissions/API access.
- **CompsAPI is still the Phase 1 MOCK** (random prices) — suggested
  prices are placeholders until a real comps feed lands; the review
  screen tells users to sanity-check.

### Jupital products button + products list (standing pattern)

- components/JupitalProductsButton.js: the shiny glossy-gold "VIEW
  OTHER JUPITAL TECHNOLOGIES PRODUCTS" button (gloss band, travelling
  sheen, gold glow), sitting under the three mode buttons on the start
  screen. **Standing rule: this button goes on the first page of EVERY
  Jupital Technologies app** — the component + constants/JupitalProducts.js
  + screens/ProductsScreen.js are written to drop into the other apps
  unchanged.
- constants/JupitalProducts.js is the single data-driven config
  (name/blurb/price/link/status per product); ProductsScreen renders
  it honestly — live links get working buttons, unfinished products
  get status badges, never fake download buttons. Current list:
  Abracadabra (YOU'RE HERE), Super AI Pals (live:
  https://gammarayzx.github.io/ai-pals/), Command Center ($1, Play
  Store listing pending), Escape from Tartaria ($1, in development —
  **blurb/link still Jon to supply; none invented**), Universal OS
  ($1, in development).
- **PRICING RULE (Jon, Dec 13 ~3:45pm, supersedes the trial idea): all
  Jupital Technologies apps cost a straight $1 — no free trials.**
  The one-day-free-trial language was removed from the promo copy,
  the spoken line, and the products list.

### Privacy rule — HARD (applies to all of the above)

Jennifer in this app says NOTHING about Jon — no name, no selling
history, nothing personal — in any in-app copy or spoken line, ever.
She only helps users with their own items, listings, and prices.
(Audit of this tree: every "Jon" string in the rebuild is inside code
comments like this one — none is user-facing. The rule is also written
into utils/VoiceReadout.js.)

### Verification (final tree, Dec 13, 2026)

- `npm install` — clean.
- Babel transform pass — 34 JS files, 0 failures.
- `npx expo config` — resolves, SDK 54.0.0, plugins expo-camera +
  expo-mail-composer.
- `npx expo export --platform android` — SUCCESS: Hermes bundle
  AppEntry-9107a2e46df409c54f5a6c453ba76857.hbc, 4.06 MB. (A throwaway
  placeholder `.env` with a dummy GEMINI_API_KEY was used for the
  export and deleted afterward; no real keys in code or bundle config.)
- New deps: expo-mail-composer ~15.0.8, expo-speech ~14.0.8.
- AffiliateConfig wiring and all Phase 1 content intact (Amazon tag
  abracadabra0a-20; EBAY_CAMPID / WALMART_AFFILIATE_ID still empty
  placeholders).

### What remains (not in this pass)

1. Real on-device object detector behind the FlipThroughPipeline
   detect interface (the reticle preview is a placeholder until then).
2. Jennifer's recorded voice clips swapped into utils/VoiceReadout.js
   (device TTS stands in until then).
3. eBay developer app registration + OAuth + Sell API publish call;
   Marketplace stays a handoff unless Meta opens a personal-listing API.
4. A real comps feed behind CompsAPI (mock today).
5. On-device test (Expo Go on Jon's phone) — still the open Phase 1 gate.
6. Escape from Tartaria blurb + link (Jon to supply).
7. Command Center Play Store listing (pending Play Console
   registration) — then update its products entry + promo copy to
   present tense with the real link.
8. Push to Jon's existing Abracadabra repo (his go-ahead, separate step).

## Phase 3 — GitHub publish + web build + pricing rule update (Dec 13, 2026)

- **PRICING RULE UPDATE (Jon, Dec 13 ~4:02pm ET; supersedes the
  ~3:45pm $1 rule recorded in Phase 2): EVERYTHING IS FREE until Jon
  is ready to put the apps on the Play Store; $1 is the Play Store
  price at launch only.** Applied in constants/JupitalProducts.js (all
  five entries now display FREE with a "Free until Play Store launch —
  $1 on the Play Store" note), utils/CommandCenterPromo.js (card +
  spoken line), screens/ProductsScreen.js (header comment), and
  screens/PricingScreen.js (Wizard plan now displays FREE; the old
  $9.99/mo was a Stripe test-mode placeholder).
- **License keys: CANCELLED by Jon (Dec 13 ~4:02pm ET).** No master
  key, personal keys, or unlock screen were built; no keys exist.
- **Web support added so the app can be played in a browser:**
  react-dom + react-native-web installed; utils/StripeCheckout.web.js
  shim (the Stripe native module cannot bundle for web; the web shim
  says plainly that checkout is mobile-only); app.json gained
  experiments.baseUrl "/Abracadabra" for the GitHub Pages path.
- **Published to Jon's existing repo gammarayzx/Abracadabra (his
  choice: old repo, not fresh).** Source pushed to main; the web export
  staged under docs/ for GitHub Pages. The GitHub connector push route
  carries text files only, so the four binary source images
  (assets/icon.png, assets/logo-3cards.png, assets/jennifer.jpg,
  assets/jennifer-starfighter.jpg) and the web build's image files
  could not be pushed through it and are listed in the publish report.
  The repo was private at publish time; GitHub Pages needs Jon to make
  it public and enable Pages (Settings → Pages → main branch, /docs).
- **GitHub username rename (Dec 13, 2026 ~4:11pm ET):** Jon renamed
  his GitHub account gammarayzx → **jupitaltech** (same account;
  display name "Jupital Technologies") and authorized updating all
  links/references to the new name. Live-facing URLs in the current
  source were updated (the Super AI Pals cross-promo link in
  constants/JupitalProducts.js now points to
  https://jupitaltech.github.io/ai-pals/, and the web build under
  docs/ was rebuilt from the updated source). Earlier sections of
  these notes keep the old name where they record what the address
  was at the time — that history is unchanged.

- **White-screen fix (Dec 13, 2026 ~4:42pm ET):** Once Pages went
  live, https://jupitaltech.github.io/Abracadabra/ served only a
  white screen. Cause: app.json experiments.baseUrl was
  "/abracadabra" (lowercase), so the web build loaded its JS bundle
  from /abracadabra/_expo/... — but GitHub Pages serves this repo
  under /Abracadabra/ (capital A, matching the repo name), so the
  bundle 404'd and nothing rendered. (The Phase 3 section above
  records the baseUrl as "/Abracadabra"; the file on disk actually
  carried the lowercase form — the record is corrected here, not
  rewritten.) Fix: baseUrl changed to "/Abracadabra", web export
  re-run, docs/ restaged (new bundle
  AppEntry-b184ed4e16b1e0e2180571a33cf90afd.js), and pushed. The
  staged index.html now references /Abracadabra/_expo/... paths.
  Note the app's internal base path is now /Abracadabra; the
  lowercase /abracadabra/ address does not serve this repo's Pages
  site.
