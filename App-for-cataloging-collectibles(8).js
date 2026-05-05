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
    wikiLink: `https://en.wikipedia.org/wiki/${encodeURIComponent(item.title || item.name)}`
  };
};