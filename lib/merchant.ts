const CATEGORY_KEYWORDS: [string, string[]][] = [
  ['AI', ['openai', 'chatgpt', 'claude', 'anthropic', 'gemini', 'copilot', 'perplexity', 'midjourney', 'cursor', 'ai']],
  ['Cloud', ['icloud', 'google one', 'dropbox', 'onedrive', 'cloud', 'storage', 'backup', 'aws', 'vercel']],
  ['Software', ['notion', 'figma', 'canva', 'adobe', 'slack', 'github', 'microsoft 365', '1password', 'software', 'productivity']],
  ['Gaming', ['game', 'games', 'gaming', 'xbox', 'playstation', 'nintendo', 'steam']],
  ['Reading', ['book', 'books', 'kindle', 'audible', 'reading']],
  ['Wellness', ['gym', 'fitness', 'yoga', 'pilates', 'workout', 'calm', 'headspace', 'meditation', 'wellness']],
  ['Learning', ['course', 'courses', 'coursera', 'duolingo', 'school', 'learning', 'education', 'tutorial']],
  ['Delivery', ['delivery', 'shipping', 'doordash', 'instacart', 'uber eats', 'dashpass']],
  ['Travel', ['travel', 'airbnb', 'hotel', 'flight', 'trip', 'tripit']],
  ['Music', ['music', 'spotify', 'tidal', 'audio', 'podcast']],
  ['Entertainment & Media', ['netflix', 'hulu', 'disney', 'streaming', 'video', 'movie', 'tv', 'max', 'peacock', 'youtube']],
  ['News', ['news', 'newspaper', 'journalism', 'times', 'wsj', 'economist', 'substack']],
  ['Shopping', ['amazon', 'walmart', 'costco']],
  ['Utilities', ['vpn', 'internet', 'broadband', 'utility', 'utilities', 'nordvpn', 'surfshark']],
];

export function cleanMerchantName(raw: string): string {
  return raw
    .slice(0, 128)
    .replace(/(?:1[ .-]?)?\(?\d{3}\)?[ .-]\d{3}[ .-]\d{4}/g, ' ')
    .replace(/\d{4,}/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[#*\-/\s]+|[#*\-/\s]+$/g, '')
    .trim();
}

export function inferCategory(raw: string): string | null {
  const name = cleanMerchantName(raw).toLowerCase();
  if (!name) return null;
  for (const [category, keywords] of CATEGORY_KEYWORDS) {
    if (keywords.some((keyword) => name.includes(keyword))) return category;
  }
  return null;
}

export function merchantTilt(name: string): string {
  const code = cleanMerchantName(name).charCodeAt(0) || 0;
  return code % 2 === 0 ? '-7deg' : '7deg';
}
