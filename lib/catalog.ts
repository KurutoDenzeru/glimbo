export interface SubscriptionCategory {
  id: string;
  label: string;
  icon: string;
  color: string;
  darkColor: string;
}

export const CATEGORIES: readonly SubscriptionCategory[] = [
  { id: 'ai', label: 'AI', icon: 'creation', color: '#6D28D9', darkColor: '#A78BFA' },
  { id: 'cloud', label: 'Cloud', icon: 'cloud-outline', color: '#0284C7', darkColor: '#38BDF8' },
  { id: 'software', label: 'Software', icon: 'apps', color: '#2563EB', darkColor: '#60A5FA' },
  { id: 'shopping', label: 'Shopping', icon: 'shopping-outline', color: '#D97706', darkColor: '#FBBF24' },
  {
    id: 'entertainment',
    label: 'Entertainment & Media',
    icon: 'play-circle-outline',
    color: '#DC2626',
    darkColor: '#F87171',
  },
  { id: 'music', label: 'Music', icon: 'music', color: '#16A34A', darkColor: '#4ADE80' },
  { id: 'fitness', label: 'Fitness', icon: 'dumbbell', color: '#EA580C', darkColor: '#FB923C' },
  { id: 'news', label: 'News', icon: 'newspaper-variant-outline', color: '#475569', darkColor: '#94A3B8' },
  { id: 'utilities', label: 'Utilities', icon: 'shield-check-outline', color: '#0D9488', darkColor: '#2DD4BF' },
  { id: 'gaming', label: 'Gaming', icon: 'gamepad-variant-outline', color: '#7C3AED', darkColor: '#C4B5FD' },
  { id: 'reading', label: 'Reading', icon: 'book-open-variant', color: '#B45309', darkColor: '#FCD34D' },
  { id: 'wellness', label: 'Wellness', icon: 'meditation', color: '#0F766E', darkColor: '#5EEAD4' },
  { id: 'learning', label: 'Learning', icon: 'school-outline', color: '#1D4ED8', darkColor: '#93C5FD' },
  { id: 'delivery', label: 'Delivery', icon: 'truck-outline', color: '#C2410C', darkColor: '#FDBA74' },
  { id: 'travel', label: 'Travel', icon: 'airplane', color: '#0369A1', darkColor: '#7DD3FC' },
  { id: 'other', label: 'Other', icon: 'tag-outline', color: '#64748B', darkColor: '#94A3B8' },
] as const;

export const CATEGORY_LABELS: readonly string[] = CATEGORIES.map((category) => category.label);

const CATEGORY_ALIASES: Record<string, string> = {
  Entertainment: 'Entertainment & Media',
  Streaming: 'Entertainment & Media',
  Media: 'Entertainment & Media',
  Fitness: 'Fitness',
  News: 'News',
  Utilities: 'Utilities',
  Shopping: 'Shopping',
  Software: 'Software',
  Cloud: 'Cloud',
  AI: 'AI',
  Music: 'Music',
  Gaming: 'Gaming',
  Reading: 'Reading',
  Wellness: 'Wellness',
  Learning: 'Learning',
  Delivery: 'Delivery',
  Travel: 'Travel',
  Other: 'Other',
};

export function normalizeCategory(value: string | undefined | null): string {
  if (!value) return 'Other';
  if (CATEGORY_LABELS.includes(value)) return value;
  return CATEGORY_ALIASES[value] ?? 'Other';
}

export function getCategory(value: string | undefined | null): SubscriptionCategory {
  const label = normalizeCategory(value);
  return CATEGORIES.find((category) => category.label === label) ?? CATEGORIES[CATEGORIES.length - 1];
}

export interface BrandPreset {
  id: string;
  name: string;
  category: string;
  color: string;
  aliases?: string[];
}

export const BRANDS: readonly BrandPreset[] = [
  { id: 'chatgpt', name: 'ChatGPT', category: 'AI', color: '#10A37F', aliases: ['ChatGPT Plus', 'OpenAI', 'OpenAI ChatGPT'] },
  { id: 'claude', name: 'Claude', category: 'AI', color: '#D97757', aliases: ['Claude Pro', 'Anthropic', 'Anthropic Claude'] },
  { id: 'gemini', name: 'Gemini', category: 'AI', color: '#4F46E5', aliases: ['Google Gemini', 'Gemini Advanced', 'Google AI'] },
  { id: 'copilot', name: 'GitHub Copilot', category: 'AI', color: '#1F2328', aliases: ['Copilot'] },
  { id: 'perplexity', name: 'Perplexity', category: 'AI', color: '#20808D', aliases: ['Perplexity Pro'] },
  { id: 'midjourney', name: 'Midjourney', category: 'AI', color: '#111827' },
  { id: 'cursor', name: 'Cursor', category: 'AI', color: '#000000', aliases: ['Cursor Pro'] },

  { id: 'icloud', name: 'iCloud', category: 'Cloud', color: '#FFFFFF', aliases: ['iCloud+', 'Apple iCloud'] },
  { id: 'google-one', name: 'Google One', category: 'Cloud', color: '#FFFFFF', aliases: ['Google Drive', 'Google Storage'] },
  { id: 'dropbox', name: 'Dropbox', category: 'Cloud', color: '#0061FF' },
  { id: 'onedrive', name: 'Microsoft OneDrive', category: 'Cloud', color: '#FFFFFF', aliases: ['OneDrive'] },
  { id: 'aws', name: 'AWS', category: 'Cloud', color: '#232F3E', aliases: ['Amazon Web Services'] },
  { id: 'google-cloud', name: 'Google Cloud', category: 'Cloud', color: '#FFFFFF', aliases: ['GCP'] },
  { id: 'vercel', name: 'Vercel', category: 'Cloud', color: '#000000', aliases: ['Vercel Pro'] },
  { id: 'digitalocean', name: 'DigitalOcean', category: 'Cloud', color: '#0080FF' },

  { id: 'microsoft-365', name: 'Microsoft 365', category: 'Software', color: '#FFFFFF', aliases: ['Office 365', 'Microsoft Office'] },
  { id: 'adobe', name: 'Adobe Creative Cloud', category: 'Software', color: '#EC1C24', aliases: ['Adobe', 'Creative Cloud'] },
  { id: 'notion', name: 'Notion', category: 'Software', color: '#FFFFFF' },
  { id: 'figma', name: 'Figma', category: 'Software', color: '#FFFFFF' },
  { id: 'canva', name: 'Canva', category: 'Software', color: '#7C3AED', aliases: ['Canva Pro'] },
  { id: 'slack', name: 'Slack', category: 'Software', color: '#4A154B' },
  { id: 'onepassword', name: '1Password', category: 'Software', color: '#0369A1' },
  { id: 'github-pro', name: 'GitHub', category: 'Software', color: '#181717', aliases: ['GitHub Pro'] },

  { id: 'amazon-prime', name: 'Amazon', category: 'Shopping', color: '#131A22', aliases: ['Amazon Prime', 'Prime', 'Amazon Prime Video'] },
  { id: 'walmart-plus', name: 'Walmart', category: 'Shopping', color: '#0071CE', aliases: ['Walmart+'] },
  { id: 'costco', name: 'Costco', category: 'Shopping', color: '#E31837' },
  { id: 'doordash', name: 'DoorDash', category: 'Shopping', color: '#EB1700', aliases: ['DoorDash DashPass', 'DashPass'] },
  { id: 'instacart', name: 'Instacart', category: 'Shopping', color: '#43B02A', aliases: ['Instacart+'] },
  { id: 'shopify', name: 'Shopify', category: 'Shopping', color: '#5E8E3E' },

  { id: 'netflix', name: 'Netflix', category: 'Entertainment & Media', color: '#141414' },
  { id: 'disney-plus', name: 'Disney+', category: 'Entertainment & Media', color: '#0F1E4F', aliases: ['Disney Plus'] },
  { id: 'hulu', name: 'Hulu', category: 'Entertainment & Media', color: '#1CE783' },
  { id: 'max', name: 'Max', category: 'Entertainment & Media', color: '#5B2BE0', aliases: ['HBO Max', 'HBO'] },
  { id: 'youtube-premium', name: 'YouTube', category: 'Entertainment & Media', color: '#FF0000', aliases: ['YouTube Premium'] },
  { id: 'apple-tv-plus', name: 'Apple TV+', category: 'Entertainment & Media', color: '#000000', aliases: ['Apple TV'] },
  { id: 'paramount-plus', name: 'Paramount+', category: 'Entertainment & Media', color: '#0064FF', aliases: ['Paramount'] },
  { id: 'peacock', name: 'Peacock', category: 'Entertainment & Media', color: '#111827' },

  { id: 'spotify', name: 'Spotify', category: 'Music', color: '#121212' },
  { id: 'apple-music', name: 'Apple Music', category: 'Music', color: '#FA2D48' },
  { id: 'youtube-music', name: 'YouTube Music', category: 'Music', color: '#FF0000' },
  { id: 'tidal', name: 'Tidal', category: 'Music', color: '#000000' },
  { id: 'audible', name: 'Audible', category: 'Music', color: '#F8991C' },

  { id: 'gym', name: 'Gym Membership', category: 'Fitness', color: '#EA580C', aliases: ['Gym'] },
  { id: 'peloton', name: 'Peloton', category: 'Fitness', color: '#DF1B2E' },
  { id: 'strava', name: 'Strava', category: 'Fitness', color: '#FC4C02' },
  { id: 'apple-fitness', name: 'Apple Fitness+', category: 'Fitness', color: '#000000' },
  { id: 'fitbit', name: 'Fitbit', category: 'Fitness', color: '#00B0B9', aliases: ['Fitbit Premium'] },

  { id: 'nyt', name: 'The New York Times', category: 'News', color: '#FFFFFF', aliases: ['NYT', 'New York Times'] },
  { id: 'wsj', name: 'The Wall Street Journal', category: 'News', color: '#FFFFFF', aliases: ['WSJ', 'Wall Street Journal'] },
  { id: 'economist', name: 'The Economist', category: 'News', color: '#E3120B', aliases: ['Economist'] },
  { id: 'substack', name: 'Substack', category: 'News', color: '#FF6719' },
  { id: 'medium', name: 'Medium', category: 'News', color: '#000000' },

  { id: 'nordvpn', name: 'NordVPN', category: 'Utilities', color: '#4687FF' },
  { id: 'expressvpn', name: 'ExpressVPN', category: 'Utilities', color: '#DA3940' },
  { id: 'surfshark', name: 'Surfshark', category: 'Utilities', color: '#1EBFBF' },

  { id: 'game-pass', name: 'Xbox Game Pass', category: 'Gaming', color: '#107C10', aliases: ['Game Pass'] },
  { id: 'ps-plus', name: 'PlayStation', category: 'Gaming', color: '#003791', aliases: ['PS Plus', 'PlayStation Plus'] },
  { id: 'nintendo-online', name: 'Nintendo Switch Online', category: 'Gaming', color: '#E60012', aliases: ['Nintendo Online'] },

  { id: 'kindle-unlimited', name: 'Kindle Unlimited', category: 'Reading', color: '#232F3E' },
  { id: 'audible-reading', name: 'Audible', category: 'Reading', color: '#F8991C' },

  { id: 'calm', name: 'Calm', category: 'Wellness', color: '#2A7DE1' },
  { id: 'headspace', name: 'Headspace', category: 'Wellness', color: '#F47D31' },

  { id: 'coursera', name: 'Coursera', category: 'Learning', color: '#0056D2', aliases: ['Coursera Plus'] },
  { id: 'duolingo', name: 'Duolingo Super', category: 'Learning', color: '#58CC02', aliases: ['Duolingo'] },

  { id: 'uber-one', name: 'Uber One', category: 'Delivery', color: '#000000', aliases: ['Uber Eats'] },
  { id: 'instacart-delivery', name: 'Instacart+', category: 'Delivery', color: '#43B02A' },

  { id: 'airbnb', name: 'Airbnb', category: 'Travel', color: '#FF385C' },
  { id: 'tripit', name: 'TripIt', category: 'Travel', color: '#00A1E4', aliases: ['TripIt Pro'] },
] as const;

function normalize(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

export function findBrandById(id: string | undefined | null): BrandPreset | undefined {
  return id ? BRANDS.find((brand) => brand.id === id) : undefined;
}

export function findBrandByName(name: string | undefined | null): BrandPreset | undefined {
  if (!name) return undefined;
  const target = normalize(name);
  if (!target) return undefined;
  for (const brand of BRANDS) {
    if (normalize(brand.name) === target) return brand;
    if (brand.aliases?.some((alias) => normalize(alias) === target)) return brand;
  }
  for (const brand of BRANDS) {
    const candidates = [brand.name, ...(brand.aliases ?? [])].map(normalize);
    if (candidates.some((candidate) => candidate.length >= 3 && (target.startsWith(candidate) || candidate.startsWith(target)))) {
      return brand;
    }
  }
  return undefined;
}

export function brandsForCategory(categoryLabel: string): BrandPreset[] {
  if (categoryLabel === 'All') return [...BRANDS];
  const label = normalizeCategory(categoryLabel);
  return BRANDS.filter((brand) => brand.category === label);
}
