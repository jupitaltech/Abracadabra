// FlipThroughPipeline — the app's REFERENCE design, per Jon's original
// concept and his May 2026 build conversation (Abracadabra.txt):
//
//   record a video flipping through comics / cards / magazines
//     → detect each item as it becomes fully visible in frame
//     → identify each item
//     → build an inventory list
//     → export the inventory to Excel
//
// STATUS: Phase 2 — NOT implemented. This file exists in the Phase 1 tree
// only to fix the pipeline's shape and slot points, so the flow lands in
// the Scan path (replacing today's single-photo path) without restructuring:
//
//   Scan tab (screens/ScanEverything.js)
//     → captureVideo() / importVideo()        [this file]
//     → extractFrames() → detectItems()       [this file]
//     → identifyItem() per detected item      [Wizard's Gemini call,
//                                              screens/WizardScreen.js]
//     → inventory list                        [Collection screen +
//                                              components/ItemCard.js]
//     → exportToExcel()                       [utils/ExportUtils.js — done]
//
// Design notes from the conversation (the parts that make it "Shazam for
// collectibles" rather than a photo scanner):
// - Frame sampling with new-cover detection: pick the frame where a cover
//   becomes fully visible, reject motion-blurred frames.
// - De-duplication: the same item flipped back to must not be counted twice.
// - Mixed-category routing: comics vs cards vs magazines in one continuous
//   video, each crop routed to the right identification path.
// - The web prototype (repo's App-for-cataloging-collectibles.html) is the
//   only prior implementation of this flow, and its identification step was
//   simulated; the production design named FFmpeg.wasm (web) / on-device
//   frame extraction (native) and a detection model — all Phase 2 choices
//   for Jon to approve. Nothing here fakes a result in the meantime.

const NOT_IMPLEMENTED = 'Flip-through pipeline is Phase 2 — not implemented yet';

export const captureVideo = async () => {
  throw new Error(NOT_IMPLEMENTED);
};

export const importVideo = async () => {
  throw new Error(NOT_IMPLEMENTED);
};

// frames: sampled stills from the video, in order.
// returns: the subset of frames where a new item is fully visible.
export const extractFrames = async (videoUri) => {
  throw new Error(NOT_IMPLEMENTED);
};

// returns: [{ frameUri, categoryGuess, bounds }] — one entry per distinct
// item, duplicates already removed.
export const detectItems = async (frames) => {
  throw new Error(NOT_IMPLEMENTED);
};

// Identification itself lives in the Wizard (Gemini); this is the seam the
// pipeline will call per detected item in Phase 2.
// returns: { title, year, category, condition, ... } structured fields.
export const identifyItem = async (frameUri, category) => {
  throw new Error(NOT_IMPLEMENTED);
};

// ─────────────────────────────────────────────────────────────────────────
// DETECTION PREVIEW — PLACEHOLDER SEAM (Phase 2, added 2026-12-13)
//
// The camera screens are built as Jennifer's first-person view: a center
// targeting reticle that lights up when an object is recognized. The real
// recognizer (detectItems above) does not exist yet, so the reticle needs
// SOMETHING to drive its 'searching' / 'locked' states while the UI is
// built and tested. That is all this is:
//
//   createDetectionPreview() cycles the UI state on timers —
//   'searching' for a bit, then 'locked', then back — so the POV screens
//   can be exercised end to end.
//
// IT DOES NOT LOOK AT CAMERA FRAMES. IT RECOGNIZES NOTHING. No item
// identity, category, or result ever comes out of it — identification
// still happens only when the user captures a photo and Jennifer
// (WizardScreen's Gemini call) identifies the real image. The camera
// screens label this "targeting preview" in-app for the same reason.
//
// When the real detector lands, it should publish the same two states
// ('searching' | 'locked', plus the detected item's bounds) and this
// preview gets deleted.
// ─────────────────────────────────────────────────────────────────────────
export const DETECTION_PREVIEW_ENABLED = true;

export const createDetectionPreview = ({
  onChange,
  lockAfterMs = 2300, // time spent 'searching' before a preview lock-on
  holdMs = 3400, // how long the preview lock holds before searching again
} = {}) => {
  let timers = [];
  let stopped = true;

  const later = (fn, ms) => {
    timers.push(setTimeout(() => {
      if (!stopped) fn();
    }, ms));
  };

  const cycle = () => {
    onChange && onChange('searching');
    later(() => {
      onChange && onChange('locked');
      later(cycle, holdMs);
    }, lockAfterMs);
  };

  return {
    start() {
      stopped = false;
      cycle();
    },
    stop() {
      stopped = true;
      timers.forEach(clearTimeout);
      timers = [];
    },
  };
};

export default { captureVideo, importVideo, extractFrames, detectItems, identifyItem, createDetectionPreview };
