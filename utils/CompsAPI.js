import { amazonSearchUrl, ebaySearchUrl } from '../constants/AffiliateConfig';

// Replace these with real API calls on your backend
export const getComps = async (item, category) => {
  // Example: Call your server which calls eBay Finding API
  // const res = await fetch('https://your-api.com/comps', {
  //   method: 'POST',
  //   body: JSON.stringify({ item, category })
  // });
  // return res.json();
  
  // Mock for now:
  return {
    lastSold: Math.floor(Math.random() * 500) + 20,
    lastSoldDate: '2026-05-01',
    avg90Day: Math.floor(Math.random() * 450) + 25,
    wikiLink: `https://en.wikipedia.org/wiki/${encodeURIComponent(item.title || item.name)}`,
    // Merchant links are built ONLY through constants/AffiliateConfig.js so
    // the Amazon tag (abracadabra0a-20) / eBay EPN campaign ID are always
    // applied when set. Added 2026-12-13.
    amazonLink: amazonSearchUrl(item.title || item.name),
    ebayLink: ebaySearchUrl(item.title || item.name)
  };
};