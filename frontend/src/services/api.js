export const predictNews = async (text) => {
  const response = await fetch('https://truthlens-api-fcsc.onrender.com/api/predict', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text })
  });
  return response.json();
};

export const getLiveNews = async (category = 'general') => {
  const response = await fetch(`https://truthlens-api-fcsc.onrender.com/api/live?category=${category}`);
  return response.json();
};

export const searchNews = async (query) => {
  const response = await fetch(`https://truthlens-api-fcsc.onrender.com/api/search?q=${encodeURIComponent(query)}`);
  return response.json();
};

export const scrapeUrl = async (url) => {
  const response = await fetch('https://truthlens-api-fcsc.onrender.com/api/scrape', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url })
  });
  return response.json();
};
