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

  { id: 'google-workspace', name: 'Google Workspace', category: 'Software', color: '#FFFFFF', aliases: ['Google Workspace', 'G Suite'] },
  { id: 'todoist', name: 'Todoist', category: 'Software', color: '#E44332' },
  { id: 'trello', name: 'Trello', category: 'Software', color: '#0079BF' },
  { id: 'asana', name: 'Asana', category: 'Software', color: '#F06A6A' },
  { id: 'linear', name: 'Linear', category: 'Software', color: '#5E6AD2' },
  { id: 'evernote', name: 'Evernote', category: 'Software', color: '#00A82D' },
  { id: 'zoom', name: 'Zoom', category: 'Software', color: '#2D8CFF' },
  { id: 'jira', name: 'Jira', category: 'Software', color: '#0052CC' },
  { id: 'gitlab', name: 'GitLab', category: 'Software', color: '#FC6D26' },
  { id: 'bitbucket', name: 'Bitbucket', category: 'Software', color: '#0052CC' },
  { id: 'jetbrains', name: 'JetBrains', category: 'Software', color: '#000000', aliases: ['JetBrains All Products'] },
  { id: 'docker', name: 'Docker', category: 'Software', color: '#2496ED' },
  { id: 'postman', name: 'Postman', category: 'Software', color: '#FF6C37' },
  { id: 'sentry', name: 'Sentry', category: 'Software', color: '#362D59' },
  { id: 'railway', name: 'Railway', category: 'Software', color: '#0B0D0E' },
  { id: 'supabase', name: 'Supabase', category: 'Software', color: '#3ECF8E' },
  { id: 'netlify', name: 'Netlify', category: 'Software', color: '#00C7B7' },
  { id: 'cloudflare', name: 'Cloudflare', category: 'Software', color: '#F38020' },
  { id: 'namecheap', name: 'Namecheap', category: 'Software', color: '#DE3723' },
  { id: 'grok', name: 'Grok', category: 'AI', color: '#111111', aliases: ['xAI', 'SuperGrok'] },
  { id: 'deepseek', name: 'DeepSeek', category: 'AI', color: '#4D6BFE' },
  { id: 'mistral', name: 'Mistral', category: 'AI', color: '#FF7000', aliases: ['Le Chat'] },
  { id: 'huggingface', name: 'Hugging Face', category: 'AI', color: '#FFD21E' },
  { id: 'runway', name: 'Runway', category: 'AI', color: '#111111' },
  { id: 'elevenlabs', name: 'ElevenLabs', category: 'AI', color: '#000000' },
  { id: 'suno', name: 'Suno', category: 'AI', color: '#111111' },
  { id: 'gamma', name: 'Gamma', category: 'AI', color: '#7C3AED' },
  { id: 'grammarly', name: 'Grammarly', category: 'AI', color: '#15C39A' },
  { id: 'backblaze', name: 'Backblaze', category: 'Cloud', color: '#E21E29' },
  { id: 'mega', name: 'Mega', category: 'Cloud', color: '#D9272E' },
  { id: 'pcloud', name: 'pCloud', category: 'Cloud', color: '#26C6DA' },
  { id: 'proton-drive', name: 'Proton Drive', category: 'Cloud', color: '#6D4AFF' },
  { id: 'sync', name: 'Sync', category: 'Cloud', color: '#2C6BED' },
  { id: 'twitch', name: 'Twitch', category: 'Entertainment & Media', color: '#9146FF' },
  { id: 'crunchyroll', name: 'Crunchyroll', category: 'Entertainment & Media', color: '#F47521' },
  { id: 'soundcloud', name: 'SoundCloud', category: 'Music', color: '#FF5500' },
  { id: 'deezer', name: 'Deezer', category: 'Music', color: '#A238FF' },
  { id: 'pandora', name: 'Pandora', category: 'Music', color: '#3668FF' },
  { id: 'ea-play', name: 'EA Play', category: 'Gaming', color: '#000000' },
  { id: 'ubisoft', name: 'Ubisoft', category: 'Gaming', color: '#0070FF', aliases: ['Ubisoft+'] },
  { id: 'steam', name: 'Steam', category: 'Gaming', color: '#171A21' },
  { id: 'myfitnesspal', name: 'MyFitnessPal', category: 'Wellness', color: '#00B4FF' },
  { id: 'whoop', name: 'Whoop', category: 'Wellness', color: '#000000' },
  { id: 'oura', name: 'Oura', category: 'Wellness', color: '#111111' },
  { id: 'noom', name: 'Noom', category: 'Wellness', color: '#F4A261' },
  { id: 'classpass', name: 'ClassPass', category: 'Wellness', color: '#00B2A9' },
  { id: 'skillshare', name: 'Skillshare', category: 'Learning', color: '#00FF84' },
  { id: 'masterclass', name: 'MasterClass', category: 'Learning', color: '#E51937' },
  { id: 'udemy', name: 'Udemy', category: 'Learning', color: '#A435F0' },
  { id: 'brilliant', name: 'Brilliant', category: 'Learning', color: '#1B6EF3' },
  { id: 'babbel', name: 'Babbel', category: 'Learning', color: '#FF7A00' },
  { id: 'bloomberg', name: 'Bloomberg', category: 'News', color: '#000000' },
  { id: 'atlantic', name: 'The Atlantic', category: 'News', color: '#000000' },
  { id: 'wired', name: 'Wired', category: 'News', color: '#000000' },
  { id: 'verge', name: 'The Verge', category: 'News', color: '#000000' },
  { id: 'guardian', name: 'The Guardian', category: 'News', color: '#052962' },
  { id: 'scribd', name: 'Scribd', category: 'Reading', color: '#1E7E34' },
  { id: 'blinkist', name: 'Blinkist', category: 'Reading', color: '#2CE080' },
  { id: 'everand', name: 'Everand', category: 'Reading', color: '#1E7E34' },
  { id: 'uber-eats', name: 'Uber Eats', category: 'Delivery', color: '#06C167' },
  { id: 'grubhub', name: 'Grubhub', category: 'Delivery', color: '#FF8000' },
  { id: 'hellofresh', name: 'HelloFresh', category: 'Delivery', color: '#91C11E' },
  { id: 'blue-apron', name: 'Blue Apron', category: 'Delivery', color: '#0A5C8A' },
  { id: 'expedia', name: 'Expedia', category: 'Travel', color: '#00355F' },
  { id: 'hopper', name: 'Hopper', category: 'Travel', color: '#FF6B00' },
  { id: 'clear', name: 'Clear', category: 'Travel', color: '#00AEEF' },
  { id: 'priority-pass', name: 'Priority Pass', category: 'Travel', color: '#003B5C' },
  { id: 'bitwarden', name: 'Bitwarden', category: 'Utilities', color: '#175DDC' },
  { id: 'dashlane', name: 'Dashlane', category: 'Utilities', color: '#0E353D' },
  { id: 'proton-vpn', name: 'Proton VPN', category: 'Utilities', color: '#6D4AFF' },
  { id: 'mullvad', name: 'Mullvad', category: 'Utilities', color: '#E00000' },
  { id: 'target-circle', name: 'Target Circle', category: 'Shopping', color: '#CC0000' },
  { id: 'sams-club', name: "Sam's Club", category: 'Shopping', color: '#0067A0' },
  { id: 'ebay', name: 'eBay', category: 'Shopping', color: '#E53238' },
  { id: 'etsy', name: 'Etsy', category: 'Shopping', color: '#F1641E' },
  { id: 'temu', name: 'Temu', category: 'Shopping', color: '#FB7701' },
  { id: 'shein', name: 'Shein', category: 'Shopping', color: '#000000' },

  { id: 'windsurf', name: 'Windsurf', category: 'AI', color: '#00B4D8' },
  { id: 'replit', name: 'Replit', category: 'AI', color: '#F26207' },
  { id: 'v0', name: 'v0', category: 'AI', color: '#000000' },
  { id: 'poe', name: 'Poe', category: 'AI', color: '#5D5CDE' },
  { id: 'meta-ai', name: 'Meta AI', category: 'AI', color: '#0866FF', aliases: ['Meta'] },
  { id: 'obsidian', name: 'Obsidian', category: 'Software', color: '#7C3AED' },
  { id: 'raycast', name: 'Raycast', category: 'Software', color: '#FF6363' },
  { id: 'arc', name: 'Arc', category: 'Software', color: '#FF4D4D' },
  { id: 'brave', name: 'Brave', category: 'Software', color: '#FB542B' },
  { id: 'firefox', name: 'Firefox', category: 'Software', color: '#FF7139' },
  { id: 'google-chrome', name: 'Google Chrome', category: 'Software', color: '#4285F4', aliases: ['Chrome'] },
  { id: 'safari', name: 'Safari', category: 'Software', color: '#006CFF' },
  { id: 'opera', name: 'Opera', category: 'Software', color: '#FF1B2D' },
  { id: 'vivaldi', name: 'Vivaldi', category: 'Software', color: '#EF3939' },
  { id: 'framer', name: 'Framer', category: 'Software', color: '#0055FF' },
  { id: 'webflow', name: 'Webflow', category: 'Software', color: '#146EF5' },
  { id: 'squarespace', name: 'Squarespace', category: 'Software', color: '#000000' },
  { id: 'wix', name: 'Wix', category: 'Software', color: '#0C6EFC' },
  { id: 'wordpress', name: 'WordPress', category: 'Software', color: '#21759B' },
  { id: 'stackoverflow', name: 'Stack Overflow', category: 'Software', color: '#F58025' },
  { id: 'kubernetes', name: 'Kubernetes', category: 'Software', color: '#326CE5' },
  { id: 'terraform', name: 'Terraform', category: 'Software', color: '#844FBA' },
  { id: 'datadog', name: 'Datadog', category: 'Software', color: '#632CA6' },
  { id: 'new-relic', name: 'New Relic', category: 'Software', color: '#1CE783' },
  { id: 'pagerduty', name: 'PagerDuty', category: 'Software', color: '#06AC38' },
  { id: 'confluence', name: 'Confluence', category: 'Software', color: '#172B4D' },
  { id: 'google-meet', name: 'Google Meet', category: 'Software', color: '#00897B' },
  { id: 'webex', name: 'Webex', category: 'Software', color: '#00C853' },
  { id: 'calendly', name: 'Calendly', category: 'Software', color: '#006BFF' },
  { id: 'cal-com', name: 'Cal.com', category: 'Software', color: '#292929' },
  { id: 'loom', name: 'Loom', category: 'Software', color: '#625DF5' },
  { id: 'miro', name: 'Miro', category: 'Software', color: '#FFD02F' },
  { id: 'mural', name: 'Mural', category: 'Software', color: '#FF4B4B' },
  { id: 'airtable', name: 'Airtable', category: 'Software', color: '#18BFFF' },
  { id: 'coda', name: 'Coda', category: 'Software', color: '#F46A54' },
  { id: 'keeper', name: 'Keeper', category: 'Utilities', color: '#00A651' },
  { id: 'lastpass', name: 'LastPass', category: 'Utilities', color: '#D32D27' },
  { id: 'discord', name: 'Discord', category: 'Software', color: '#5865F2', aliases: ['Discord Nitro'] },
  { id: 'aliexpress', name: 'AliExpress', category: 'Shopping', color: '#FF4747' },
  { id: 'wish', name: 'Wish', category: 'Shopping', color: '#2FB7EC' },
  { id: 'ikea', name: 'IKEA', category: 'Shopping', color: '#0058A3' },
  { id: 'nike', name: 'Nike', category: 'Shopping', color: '#111111' },
  { id: 'adidas', name: 'Adidas', category: 'Shopping', color: '#000000' },
  { id: 'zalando', name: 'Zalando', category: 'Shopping', color: '#FF6900' },
  { id: 'plex', name: 'Plex', category: 'Entertainment & Media', color: '#E5A00D' },
  { id: 'vimeo', name: 'Vimeo', category: 'Entertainment & Media', color: '#1AB7EA' },
  { id: 'epic-games', name: 'Epic Games', category: 'Gaming', color: '#313131' },
  { id: 'riot-games', name: 'Riot Games', category: 'Gaming', color: '#D32936' },
  { id: 'ea', name: 'EA', category: 'Gaming', color: '#000000' },
  { id: 'humble-bundle', name: 'Humble Bundle', category: 'Gaming', color: '#CB272C' },
  { id: 'goodreads', name: 'Goodreads', category: 'Reading', color: '#372213' },
  { id: 'wattpad', name: 'Wattpad', category: 'Reading', color: '#FF6122' },
  { id: 'instapaper', name: 'Instapaper', category: 'Reading', color: '#1F1F1F' },
  { id: 'khan-academy', name: 'Khan Academy', category: 'Learning', color: '#14BF96' },
  { id: 'edx', name: 'edX', category: 'Learning', color: '#02262B' },
  { id: 'codecademy', name: 'Codecademy', category: 'Learning', color: '#1F4056' },
  { id: 'freecodecamp', name: 'freeCodeCamp', category: 'Learning', color: '#0A0A23' },
  { id: 'pluralsight', name: 'Pluralsight', category: 'Learning', color: '#F15B2A' },
  { id: 'datacamp', name: 'DataCamp', category: 'Learning', color: '#03EF62' },
  { id: 'deliveroo', name: 'Deliveroo', category: 'Delivery', color: '#00CCBC' },
  { id: 'just-eat', name: 'Just Eat', category: 'Delivery', color: '#FF8000' },
  { id: 'postmates', name: 'Postmates', category: 'Delivery', color: '#000000' },
  { id: 'uber', name: 'Uber', category: 'Travel', color: '#000000' },
  { id: 'lyft', name: 'Lyft', category: 'Travel', color: '#FF00BF' },
  { id: 'booking', name: 'Booking.com', category: 'Travel', color: '#003580' },
  { id: 'tripadvisor', name: 'Tripadvisor', category: 'Travel', color: '#34E0A1' },
  { id: 'hotels', name: 'Hotels.com', category: 'Travel', color: '#EF3346' },
  { id: 'trivago', name: 'Trivago', category: 'Travel', color: '#E5007D' },
  { id: 'alltrails', name: 'AllTrails', category: 'Travel', color: '#14213D' },
  { id: 'cnn', name: 'CNN', category: 'News', color: '#CC0000' },
  { id: 'vox', name: 'Vox', category: 'News', color: '#000000' },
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
  const rows =
    categoryLabel === 'All'
      ? [...BRANDS]
      : BRANDS.filter((brand) => brand.category === normalizeCategory(categoryLabel));
  return rows.sort((a, b) => a.name.localeCompare(b.name));
}

export function searchBrands(query: string): BrandPreset[] {
  const terms = normalize(query).split(' ').filter(Boolean);
  const rows =
    terms.length === 0
      ? [...BRANDS]
      : BRANDS.filter((brand) => {
          const haystack = normalize(
            [brand.name, brand.category, ...(brand.aliases ?? [])].join(' '),
          );
          return terms.every((term) => haystack.includes(term));
        });
  return rows.sort((a, b) => a.name.localeCompare(b.name));
}
