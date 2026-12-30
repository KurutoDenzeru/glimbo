import { SIMPLE_ICON_CATALOG } from './simple-icons-catalog.generated';

const SIMPLE_ICON_SLUGS: Record<string, string> = {
  claude: 'claude',
  gemini: 'googlegemini',
  copilot: 'githubcopilot',
  perplexity: 'perplexity',
  cursor: 'cursor',
  deepseek: 'deepseek',
  mistral: 'mistralai',
  huggingface: 'huggingface',
  elevenlabs: 'elevenlabs',
  suno: 'suno',
  grammarly: 'grammarly',
  icloud: 'icloud',
  'google-one': 'googledrive',
  dropbox: 'dropbox',
  'google-cloud': 'googlecloud',
  vercel: 'vercel',
  digitalocean: 'digitalocean',
  notion: 'notion',
  figma: 'figma',
  onepassword: '1password',
  'github-pro': 'github',
  doordash: 'doordash',
  instacart: 'instacart',
  'instacart-delivery': 'instacart',
  shopify: 'shopify',
  netflix: 'netflix',
  max: 'max',
  'youtube-premium': 'youtube',
  'apple-tv-plus': 'appletv',
  'paramount-plus': 'paramountplus',
  spotify: 'spotify',
  'apple-music': 'applemusic',
  'youtube-music': 'youtubemusic',
  tidal: 'tidal',
  audible: 'audible',
  'audible-reading': 'audible',
  peloton: 'peloton',
  strava: 'strava',
  fitbit: 'fitbit',
  nyt: 'newyorktimes',
  substack: 'substack',
  medium: 'medium',
  nordvpn: 'nordvpn',
  expressvpn: 'expressvpn',
  surfshark: 'surfshark',
  'ps-plus': 'playstation',
  headspace: 'headspace',
  coursera: 'coursera',
  duolingo: 'duolingo',
  airbnb: 'airbnb',
  todoist: 'todoist',
  trello: 'trello',
  asana: 'asana',
  linear: 'linear',
  evernote: 'evernote',
  zoom: 'zoom',
  jira: 'jira',
  gitlab: 'gitlab',
  bitbucket: 'bitbucket',
  jetbrains: 'jetbrains',
  docker: 'docker',
  postman: 'postman',
  sentry: 'sentry',
  railway: 'railway',
  supabase: 'supabase',
  netlify: 'netlify',
  cloudflare: 'cloudflare',
  namecheap: 'namecheap',
  backblaze: 'backblaze',
  mega: 'mega',
  'proton-drive': 'protondrive',
  twitch: 'twitch',
  crunchyroll: 'crunchyroll',
  soundcloud: 'soundcloud',
  deezer: 'deezer',
  pandora: 'pandora',
  ubisoft: 'ubisoft',
  steam: 'steam',
  skillshare: 'skillshare',
  udemy: 'udemy',
  guardian: 'theguardian',
  hellofresh: 'hellofresh',
  expedia: 'expedia',
  bitwarden: 'bitwarden',
  dashlane: 'dashlane',
  'proton-vpn': 'protonvpn',
  mullvad: 'mullvad',
  'sams-club': 'samsclub',
  ebay: 'ebay',
  etsy: 'etsy',
  'target-circle': 'target',
  'uber-eats': 'ubereats',
  'uber-one': 'uber',
  windsurf: 'windsurf',
  replit: 'replit',
  v0: 'v0',
  poe: 'poe',
  'meta-ai': 'meta',
  obsidian: 'obsidian',
  raycast: 'raycast',
  arc: 'arc',
  brave: 'brave',
  firefox: 'firefox',
  'google-chrome': 'googlechrome',
  safari: 'safari',
  opera: 'opera',
  vivaldi: 'vivaldi',
  framer: 'framer',
  webflow: 'webflow',
  squarespace: 'squarespace',
  wix: 'wix',
  wordpress: 'wordpress',
  stackoverflow: 'stackoverflow',
  kubernetes: 'kubernetes',
  terraform: 'terraform',
  datadog: 'datadog',
  'new-relic': 'newrelic',
  pagerduty: 'pagerduty',
  confluence: 'confluence',
  'google-meet': 'googlemeet',
  webex: 'webex',
  calendly: 'calendly',
  'cal-com': 'caldotcom',
  loom: 'loom',
  miro: 'miro',
  mural: 'mural',
  airtable: 'airtable',
  coda: 'coda',
  keeper: 'keeper',
  lastpass: 'lastpass',
  discord: 'discord',
  aliexpress: 'aliexpress',
  wish: 'wish',
  ikea: 'ikea',
  nike: 'nike',
  adidas: 'adidas',
  zalando: 'zalando',
  plex: 'plex',
  vimeo: 'vimeo',
  'epic-games': 'epicgames',
  'riot-games': 'riotgames',
  ea: 'ea',
  'humble-bundle': 'humblebundle',
  goodreads: 'goodreads',
  wattpad: 'wattpad',
  instapaper: 'instapaper',
  'khan-academy': 'khanacademy',
  edx: 'edx',
  codecademy: 'codecademy',
  freecodecamp: 'freecodecamp',
  pluralsight: 'pluralsight',
  datacamp: 'datacamp',
  deliveroo: 'deliveroo',
  'just-eat': 'justeat',
  postmates: 'postmates',
  uber: 'uber',
  lyft: 'lyft',
  booking: 'bookingdotcom',
  tripadvisor: 'tripadvisor',
  hotels: 'hotelsdotcom',
  trivago: 'trivago',
  alltrails: 'alltrails',
  cnn: 'cnn',
  vox: 'vox',
};

export interface SimpleIconMeta {
  slug: string;
  title: string;
  hex: string;
  aliases: string[];
}

function normalize(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

const CATALOG: SimpleIconMeta[] = SIMPLE_ICON_CATALOG.map(([slug, title, hex, aliases]) => ({
  slug,
  title,
  hex,
  aliases: aliases ? aliases.split('|') : [],
}));
const BY_SLUG = new Map(CATALOG.map((icon) => [icon.slug, icon]));
const SEARCH_TEXT = new Map(
  CATALOG.map((icon) => [
    icon.slug,
    normalize([icon.title, icon.slug, ...icon.aliases].join(' ')),
  ]),
);

export function simpleIconSlug(brandId: string): string | null {
  return SIMPLE_ICON_SLUGS[brandId] ?? null;
}

export function simpleIconMeta(slug: string): SimpleIconMeta | undefined {
  return BY_SLUG.get(slug);
}

export function searchSimpleIcons(query: string): SimpleIconMeta[] {
  const terms = normalize(query).split(' ').filter(Boolean);
  if (terms.length === 0) return CATALOG;
  return CATALOG.filter((icon) => {
    const text = SEARCH_TEXT.get(icon.slug) ?? '';
    return terms.every((term) => text.includes(term));
  });
}

function parseHex(hex: string): [number, number, number] {
  const value = hex.replace('#', '');
  const full =
    value.length === 3
      ? value
          .split('')
          .map((char) => char + char)
          .join('')
      : value;
  return [
    parseInt(full.slice(0, 2), 16) || 0,
    parseInt(full.slice(2, 4), 16) || 0,
    parseInt(full.slice(4, 6), 16) || 0,
  ];
}

function toHex(value: number): string {
  return Math.max(0, Math.min(255, Math.round(value)))
    .toString(16)
    .padStart(2, '0')
    .toUpperCase();
}

function mixHex(base: string, tint: string, amount: number): string {
  const [br, bg, bb] = parseHex(base);
  const [tr, tg, tb] = parseHex(tint);
  return `#${toHex(br + (tr - br) * amount)}${toHex(bg + (tg - bg) * amount)}${toHex(bb + (tb - bb) * amount)}`;
}

export interface SimpleIconTile {
  background: string;
  foreground: string;
  light: boolean;
}

export function simpleIconTile(hex: string, scheme: 'light' | 'dark'): SimpleIconTile {
  const [red, green, blue] = parseHex(hex);
  const light = (0.299 * red + 0.587 * green + 0.114 * blue) / 255 < 0.45;
  const base = light
    ? scheme === 'dark'
      ? '#E8E8E4'
      : '#FFFFFF'
    : scheme === 'dark'
      ? '#0B0B0C'
      : '#1A1A1E';
  return {
    background: mixHex(base, hex, light ? 0.18 : 0.24),
    foreground: `#${hex.replace('#', '').toUpperCase()}`,
    light,
  };
}

export function normalizeSimpleIconSvg(xml: string, color: string): string {
  const hex = color.replace('#', '');
  return xml
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<path\b([^>]*?)\/?>/gi, (_match, attrs: string) => {
      const clean = attrs.replace(/\sfill\s*=\s*"[^"]*"/gi, '').replace(/\sfill\s*=\s*'[^']*'/gi, '');
      return `<path fill="#${hex}"${clean}/>`;
    });
}
