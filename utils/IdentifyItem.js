import { GoogleGenerativeAI } from '@google/generative-ai';
import * as FileSystem from 'expo-file-system/legacy';
import { GEMINI_API_KEY } from '@env';

// identifyImage — the app's Gemini identification call, factored out of
// WizardScreen (Phase 2) so Jennifer's other flows (Sell mode's listing
// drafts) use the exact same identification: same model
// (gemini-2.0-flash), same prompt, same @env key pattern. WizardScreen
// calls this too — its chat behavior around the call is unchanged.
//
// Returns Gemini's free-text identification. Throws on failure; callers
// show the error. No key material lives in this file — GEMINI_API_KEY
// comes from the local .env via react-native-dotenv, as before.

const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

export const IDENTIFY_PROMPT =
  'Identify this collectible item. What is it? Be specific about name, year, and details.';

export const identifyImage = async (imageUri) => {
  const base64 = await FileSystem.readAsStringAsync(imageUri, {
    encoding: 'base64',
  });

  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
  const result = await model.generateContent([
    { inlineData: { data: base64, mimeType: 'image/jpeg' } },
    IDENTIFY_PROMPT,
  ]);

  return result.response.text();
};

// A short display title from a free-text identification: the first
// meaningful line, markdown stripped, length-capped. Used for inventory
// items and as the seed of an eBay listing title.
export const deriveTitle = (text, maxLen = 70) => {
  const line = (text || '')
    .split('\n')
    .map((t) => t.replace(/[#*_>`•-]/g, '').trim())
    .filter(Boolean)[0];
  const title = line || 'Unidentified item';
  return title.length > maxLen ? title.slice(0, maxLen - 1).trimEnd() + '…' : title;
};
