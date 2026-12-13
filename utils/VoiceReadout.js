import * as Speech from 'expo-speech';
import { PROMO_SPOKEN_LINE } from './CommandCenterPromo';

// ─────────────────────────────────────────────────────────────────────────
// JENNIFER'S VOICE — PLACEHOLDER (Phase 2)
//
// PRIVACY RULE (HARD — Jon, 2026-12-13): Jennifer says NOTHING about
// Jon in this app — not his name, not his eBay selling history, nothing
// personal about him, ever, in any spoken line or on-screen copy. She
// only helps users with THEIR OWN items, listings, prices, and app
// activities. Every line in this module follows that rule.
//
// Jennifer Daydream is the agent inside Abracadabra, and she speaks in
// two places: the start screen's sing-song "Abracadabra" intro line, and
// reading a finished inventory list aloud on the Results screen.
//
// For now both use the DEVICE text-to-speech voice via expo-speech.
// That is a stand-in, NOT Jennifer's real voice: her recorded voice
// (the Bella voice clips used in Jon's Command Center) is a separate
// asset step — when those clips land, they replace the Speech.speak
// calls behind these same functions and nothing else changes.
//
// The intro line leans pitch up and rate down to fake a sing-song lilt
// with plain TTS. (Deliberately NOT ElevenLabs speech-to-speech singing
// conversion — Jon tried that route and banned it as bad quality.)
// ─────────────────────────────────────────────────────────────────────────

// The start-screen intro: Jennifer sings "Abracadabra" as the logo
// pulses and the app comes on.
export const speakIntroLine = () => {
  Speech.stop();
  Speech.speak('Abracadabra', { pitch: 1.35, rate: 0.8 });
};

// Reads a finished inventory list aloud, in order, the way Jennifer
// would hand it back to the user. onDone fires after the last line.
export const readItemList = (items, { onDone } = {}) => {
  Speech.stop();
  const lines = [
    `Here's your inventory. I found ${items.length} item${items.length === 1 ? '' : 's'}.`,
  ];
  items.forEach((item, i) => {
    let line = `Item ${i + 1}: ${item.title || item.name || 'Untitled item'}.`;
    if (item.year) line += ` From ${item.year}.`;
    if (item.condition || item.system) line += ` Condition: ${item.condition || item.system}.`;
    lines.push(line);
  });
  lines.push("That's everything. Abracadabra!");

  lines.forEach((line, idx) => {
    Speech.speak(line, {
      pitch: 1.15,
      rate: 0.95,
      onDone: idx === lines.length - 1 ? onDone : undefined,
    });
  });
};

// Jennifer explains a Sell draft's price out loud (same device-TTS
// placeholder voice as everything in this module). The wording matches
// the on-screen explanation on the Sell review screen: Jon's pricing
// rule is recent sold price minus 10%, on purpose, so items sell fast —
// a win for everybody.
export const speakListingExplanation = ({ title, price, lastSold } = {}) => {
  Speech.stop();
  const lines = [];
  if (title) lines.push(`Here's your listing draft for ${title}.`);
  if (lastSold != null && price) {
    lines.push(
      `Recent ones have sold for about ${lastSold} dollars. ` +
        `I priced yours at ${price} dollars — that's ten percent below the sold price, on purpose, so your item sells faster. ` +
        `The buyer gets a deal, and you move your item quickly. It's a win for everybody. ` +
        `You can change the price to anything you like before posting.`
    );
  } else if (price) {
    lines.push(`I suggested a price of ${price} dollars. You can change it to anything you like before posting.`);
  } else {
    lines.push(`I couldn't find recent sold prices for this one, so set the price to whatever feels right.`);
  }
  lines.forEach((line) => Speech.speak(line, { pitch: 1.15, rate: 0.95 }));
};

// Jennifer's Command Center promo, spoken when a user keeps asking
// general questions beyond the app's job. Copy lives in
// utils/CommandCenterPromo.js (edit it there); phrased as "coming to
// the Google Play Store" because the listing isn't live yet.
export const speakCommandCenterPromo = () => {
  Speech.stop();
  Speech.speak(PROMO_SPOKEN_LINE, { pitch: 1.15, rate: 0.95 });
};

export const stopSpeaking = () => {
  Speech.stop();
};
