import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { Ionicons } from '@expo/vector-icons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import type { ReactNode } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import Svg, { G, Line, Path, Rect, SvgXml } from 'react-native-svg';
import { useApp } from '@/lib/app-context';
import { findBrandById, findBrandByName, getCategory } from '@/lib/catalog';
import { useSimpleIcon } from '@/lib/simple-icon-cache';
import { simpleIconMeta, simpleIconSlug, simpleIconTile } from '@/lib/simple-icons';

const PERPLEXITY_PATH =
  'M22.3977 7.0896h-2.3106V.0676l-7.5094 6.3542V.1577h-1.1554v6.1966L4.4904 0v7.0896H1.6023v10.3976h2.8882V24l6.932-6.3591v6.2005h1.1554v-6.0469l6.9318 6.1807v-6.4879h2.8882V7.0896zm-3.4657-4.531v4.531h-5.355l5.355-4.531zm-13.2862.0676 4.8691 4.4634H5.6458V2.6262zM2.7576 16.332V8.245h7.8476l-6.1149 6.1147v1.9723H2.7576zm2.8882 5.0404v-3.8852h.0001v-2.6488l5.7763-5.7764v7.0111l-5.7764 5.2993zm12.7086.0248-5.7766-5.1509V9.0618l5.7766 5.7766v6.5588zm2.8882-5.0652h-1.733v-1.9723L13.3948 8.245h7.8478v8.087z';

const OPENAI_PATH =
  'M22.282 9.821a6 6 0 0 0-.516-4.91a6.05 6.05 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a6 6 0 0 0-3.998 2.9a6.05 6.05 0 0 0 .743 7.097a5.98 5.98 0 0 0 .51 4.911a6.05 6.05 0 0 0 6.515 2.9A6 6 0 0 0 13.26 24a6.06 6.06 0 0 0 5.772-4.206a6 6 0 0 0 3.997-2.9a6.06 6.06 0 0 0-.747-7.073M13.26 22.43a4.48 4.48 0 0 1-2.876-1.04l.141-.081l4.779-2.758a.8.8 0 0 0 .392-.681v-6.737l2.02 1.168a.07.07 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.494M3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085l4.783 2.759a.77.77 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.5 4.5 0 0 1-6.14-1.646M2.34 7.896a4.5 4.5 0 0 1 2.366-1.973V11.6a.77.77 0 0 0 .388.677l5.815 3.354l-2.02 1.168a.08.08 0 0 1-.071 0l-4.83-2.786A4.504 4.504 0 0 1 2.34 7.872zm16.597 3.855l-5.833-3.387L15.119 7.2a.08.08 0 0 1 .071 0l4.83 2.791a4.494 4.494 0 0 1-.676 8.105v-5.678a.79.79 0 0 0-.407-.667m2.01-3.023l-.141-.085l-4.774-2.782a.78.78 0 0 0-.785 0L9.409 9.23V6.897a.07.07 0 0 1 .028-.061l4.83-2.787a4.5 4.5 0 0 1 6.68 4.66zm-12.64 4.135l-2.02-1.164a.08.08 0 0 1-.038-.057V6.075a4.5 4.5 0 0 1 7.375-3.453l-.142.08L8.704 5.46a.8.8 0 0 0-.393.681zm1.097-2.365l2.602-1.5l2.607 1.5v2.999l-2.597 1.5l-2.607-1.5Z';

const CURSOR_PATH =
  'M11.503.131 1.891 5.678a.84.84 0 0 0-.42.726v11.188c0 .3.162.575.42.724l9.609 5.55a1 1 0 0 0 .998 0l9.61-5.55a.84.84 0 0 0 .42-.724V6.404a.84.84 0 0 0-.42-.726L12.497.131a1.01 1.01 0 0 0-.996 0M2.657 6.338h18.55c.263 0 .43.287.297.515L12.23 22.918c-.062.107-.229.064-.229-.06V12.335a.59.59 0 0 0-.295-.51l-9.11-5.257c-.109-.063-.064-.23.061-.23';

const CANVA_PATH =
  'M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12s12-5.373 12-12S18.627 0 12 0M6.962 7.68c.754 0 1.337.549 1.405 1.2c.069.583-.171 1.097-.822 1.406c-.343.171-.48.172-.549.069c-.034-.069 0-.137.069-.206c.617-.514.617-.926.548-1.508c-.034-.378-.308-.618-.583-.618c-1.2 0-2.914 2.674-2.674 4.629c.103.754.549 1.646 1.509 1.646c.308 0 .65-.103.96-.24c.5-.264.799-.47 1.097-.8c-.073-.885.704-2.046 1.851-2.046c.515 0 .926.205.96.583c.068.514-.377.582-.514.582s-.378-.034-.378-.17c-.034-.138.309-.07.275-.378c-.035-.206-.24-.274-.446-.274c-.72 0-1.131.994-1.029 1.611c.035.275.172.549.447.549c.205 0 .514-.31.617-.755c.068-.308.343-.514.583-.514c.102 0 .17.034.205.171v.138c-.034.137-.137.548-.102.651c0 .069.034.171.17.171c.092 0 .436-.18.777-.459c.117-.59.253-1.298.253-1.357c.034-.24.137-.48.617-.48c.103 0 .171.034.205.171v.138l-.136.617c.445-.583 1.097-.994 1.508-.994c.172 0 .309.102.309.274c0 .103 0 .274-.069.446c-.137.377-.309.96-.412 1.474c0 .137.035.274.207.274s.685-.206 1.096-.754l.007-.004c-.002-.068-.007-.134-.007-.202c0-.411.035-.754.104-.994c.068-.274.411-.514.617-.514c.103 0 .205.069.205.171c0 .035 0 .103-.034.137c-.137.446-.24.857-.24 1.269c0 .24.034.582.102.788c0 .034.035.069.07.069c.068 0 .548-.445.89-1.028c-.308-.206-.48-.549-.48-.96c0-.72.446-1.097.858-1.097c.343 0 .617.24.617.72c0 .308-.103.65-.274.96h.102a.77.77 0 0 0 .584-.24a.3.3 0 0 1 .134-.117c.335-.425.83-.74 1.41-.74c.48 0 .924.205.959.582c.068.515-.378.618-.515.618l-.002-.002c-.138 0-.377-.035-.377-.172s.309-.068.274-.376c-.034-.206-.24-.275-.446-.275c-.686 0-1.13.891-1.028 1.611c.034.275.171.583.445.583c.206 0 .515-.308.652-.754c.068-.274.343-.514.583-.514c.103 0 .17.034.205.171c0 .069 0 .206-.137.652c-.17.308-.171.48-.137.617c.034.274.171.48.309.583c.034.034.068.102.068.102c0 .069-.034.138-.137.138c-.034 0-.068 0-.103-.035c-.514-.205-.72-.548-.789-.891c-.205.24-.445.377-.72.377c-.445 0-.89-.411-.96-.926a1.6 1.6 0 0 1 .075-.649c-.203.13-.422.203-.623.203h-.17c-.447.652-.927 1.098-1.27 1.303a.9.9 0 0 1-.377.104c-.068 0-.171-.035-.205-.104c-.095-.152-.156-.392-.193-.667c-.481.527-1.145.805-1.453.805c-.343 0-.548-.206-.582-.55v-.376c.102-.754.377-1.2.377-1.337a.074.074 0 0 0-.069-.07c-.24 0-1.028.824-1.166 1.373l-.103.445c-.068.309-.377.515-.582.515c-.103 0-.172-.035-.206-.172v-.137l.046-.233c-.435.31-.87.508-1.075.508c-.308 0-.48-.172-.514-.412c-.206.274-.445.412-.754.412c-.352 0-.696-.24-.862-.593c-.244.275-.523.553-.852.764c-.48.309-1.028.549-1.68.549c-.582 0-1.097-.309-1.371-.583c-.412-.377-.651-.96-.686-1.509c-.205-1.68.823-3.84 2.4-4.8c.378-.205.755-.343 1.132-.343m9.77 3.291c-.104 0-.172.172-.172.343c0 .274.137.583.309.755a1.7 1.7 0 0 0 .102-.583c0-.343-.137-.515-.24-.515z';

type Visual =
  | { kind: 'fa6'; name: string; color?: string }
  | { kind: 'mci'; name: string; color?: string }
  | { kind: 'text'; text: string; color?: string; sizeFactor?: number }
  | { kind: 'openai' }
  | { kind: 'claude' }
  | { kind: 'gemini' }
  | { kind: 'perplexity' }
  | { kind: 'midjourney' }
  | { kind: 'notion' }
  | { kind: 'figma' }
  | { kind: 'google-one' }
  | { kind: 'cursor' }
  | { kind: 'canva' };

const BRAND_VISUALS: Record<string, Visual> = {
  chatgpt: { kind: 'openai' },
  claude: { kind: 'claude' },
  gemini: { kind: 'gemini' },
  copilot: { kind: 'fa6', name: 'github' },
  perplexity: { kind: 'perplexity' },
  midjourney: { kind: 'midjourney' },
  cursor: { kind: 'cursor' },

  icloud: { kind: 'mci', name: 'apple-icloud', color: '#3693F3' },
  'google-one': { kind: 'google-one' },
  dropbox: { kind: 'fa6', name: 'dropbox' },
  onedrive: { kind: 'mci', name: 'microsoft-onedrive', color: '#0078D4' },
  aws: { kind: 'fa6', name: 'aws', color: '#FF9900' },
  'google-cloud': { kind: 'mci', name: 'google-cloud', color: '#4285F4' },
  vercel: { kind: 'mci', name: 'triangle' },
  digitalocean: { kind: 'mci', name: 'digital-ocean' },

  'microsoft-365': { kind: 'mci', name: 'microsoft', color: '#0078D4' },
  adobe: { kind: 'text', text: 'Ai' },
  notion: { kind: 'notion' },
  figma: { kind: 'figma' },
  canva: { kind: 'canva' },
  slack: { kind: 'fa6', name: 'slack' },
  onepassword: { kind: 'mci', name: 'key-variant' },
  'github-pro': { kind: 'fa6', name: 'github' },

  'amazon-prime': { kind: 'fa6', name: 'amazon', color: '#FF9900' },
  'walmart-plus': { kind: 'text', text: 'W' },
  costco: { kind: 'text', text: 'C' },
  doordash: { kind: 'text', text: 'D' },
  instacart: { kind: 'text', text: 'I' },
  shopify: { kind: 'fa6', name: 'shopify' },

  netflix: { kind: 'mci', name: 'netflix', color: '#E50914' },
  'disney-plus': { kind: 'text', text: 'D+' },
  hulu: { kind: 'mci', name: 'hulu', color: '#0B0C0C' },
  max: { kind: 'text', text: 'MAX', sizeFactor: 0.27 },
  'youtube-premium': { kind: 'fa6', name: 'youtube' },
  'apple-tv-plus': { kind: 'fa6', name: 'apple' },
  'paramount-plus': { kind: 'mci', name: 'image-filter-hdr' },
  peacock: { kind: 'text', text: 'P' },

  spotify: { kind: 'fa6', name: 'spotify', color: '#1DB954' },
  'apple-music': { kind: 'fa6', name: 'apple' },
  'youtube-music': { kind: 'fa6', name: 'youtube' },
  tidal: { kind: 'text', text: 'T' },
  audible: { kind: 'fa6', name: 'audible', color: '#111111' },

  gym: { kind: 'mci', name: 'dumbbell' },
  peloton: { kind: 'text', text: 'P' },
  strava: { kind: 'fa6', name: 'strava' },
  'apple-fitness': { kind: 'fa6', name: 'apple' },
  fitbit: { kind: 'mci', name: 'watch' },

  nyt: { kind: 'text', text: 'T', color: '#111111' },
  wsj: { kind: 'text', text: 'WSJ', color: '#111111', sizeFactor: 0.28 },
  economist: { kind: 'text', text: 'E' },
  substack: { kind: 'mci', name: 'send' },
  medium: { kind: 'fa6', name: 'medium' },

  nordvpn: { kind: 'mci', name: 'shield-lock' },
  expressvpn: { kind: 'mci', name: 'shield-key' },
  surfshark: { kind: 'mci', name: 'shield-check' },

  'google-workspace': { kind: 'fa6', name: 'google' },
  todoist: { kind: 'mci', name: 'checkbox-marked-circle-outline' },
  trello: { kind: 'fa6', name: 'trello' },
  asana: { kind: 'text', text: 'A' },
  linear: { kind: 'mci', name: 'vector-line' },
  evernote: { kind: 'text', text: 'E' },
  zoom: { kind: 'mci', name: 'video' },
  jira: { kind: 'fa6', name: 'jira' },
  gitlab: { kind: 'fa6', name: 'gitlab' },
  bitbucket: { kind: 'fa6', name: 'bitbucket' },
  jetbrains: { kind: 'mci', name: 'code-tags' },
  docker: { kind: 'fa6', name: 'docker' },
  postman: { kind: 'mci', name: 'send' },
  sentry: { kind: 'text', text: 'S' },
  railway: { kind: 'mci', name: 'train' },
  supabase: { kind: 'mci', name: 'lightning-bolt' },
  netlify: { kind: 'mci', name: 'earth' },
  cloudflare: { kind: 'mci', name: 'cloud' },
  namecheap: { kind: 'text', text: 'N' },
  grok: { kind: 'mci', name: 'robot' },
  deepseek: { kind: 'mci', name: 'brain' },
  mistral: { kind: 'mci', name: 'fire' },
  huggingface: { kind: 'mci', name: 'emoticon-happy-outline' },
  runway: { kind: 'mci', name: 'filmstrip' },
  elevenlabs: { kind: 'mci', name: 'waveform' },
  suno: { kind: 'mci', name: 'music-circle' },
  gamma: { kind: 'mci', name: 'presentation' },
  grammarly: { kind: 'mci', name: 'spellcheck' },
  backblaze: { kind: 'mci', name: 'backup-restore' },
  mega: { kind: 'text', text: 'M' },
  pcloud: { kind: 'mci', name: 'cloud-outline' },
  'proton-drive': { kind: 'mci', name: 'cloud-lock' },
  sync: { kind: 'mci', name: 'sync' },
  twitch: { kind: 'fa6', name: 'twitch' },
  crunchyroll: { kind: 'mci', name: 'movie-open' },
  soundcloud: { kind: 'fa6', name: 'soundcloud' },
  deezer: { kind: 'text', text: 'D' },
  pandora: { kind: 'text', text: 'P' },
  'ea-play': { kind: 'text', text: 'EA' },
  ubisoft: { kind: 'mci', name: 'gamepad-variant' },
  steam: { kind: 'fa6', name: 'steam' },
  myfitnesspal: { kind: 'mci', name: 'run' },
  whoop: { kind: 'mci', name: 'heart-pulse' },
  oura: { kind: 'mci', name: 'ring' },
  noom: { kind: 'mci', name: 'scale-bathroom' },
  classpass: { kind: 'mci', name: 'dumbbell' },
  skillshare: { kind: 'mci', name: 'school' },
  masterclass: { kind: 'mci', name: 'video-vintage' },
  udemy: { kind: 'text', text: 'U' },
  brilliant: { kind: 'mci', name: 'lightbulb-on' },
  babbel: { kind: 'mci', name: 'translate' },
  bloomberg: { kind: 'text', text: 'B' },
  atlantic: { kind: 'text', text: 'A' },
  wired: { kind: 'text', text: 'W' },
  verge: { kind: 'text', text: 'V' },
  guardian: { kind: 'text', text: 'G' },
  scribd: { kind: 'mci', name: 'book-open-page-variant' },
  blinkist: { kind: 'mci', name: 'book-open-variant' },
  everand: { kind: 'mci', name: 'book-open-page-variant' },
  'uber-eats': { kind: 'mci', name: 'food' },
  grubhub: { kind: 'mci', name: 'silverware-fork-knife' },
  hellofresh: { kind: 'mci', name: 'food-apple' },
  'blue-apron': { kind: 'mci', name: 'chef-hat' },
  expedia: { kind: 'mci', name: 'airplane' },
  hopper: { kind: 'mci', name: 'airplane-takeoff' },
  clear: { kind: 'mci', name: 'badge-account' },
  'priority-pass': { kind: 'mci', name: 'airplane' },
  bitwarden: { kind: 'mci', name: 'shield-key' },
  dashlane: { kind: 'mci', name: 'shield-check' },
  'proton-vpn': { kind: 'mci', name: 'shield-lock' },
  mullvad: { kind: 'mci', name: 'shield' },
  'target-circle': { kind: 'mci', name: 'target' },
  'sams-club': { kind: 'mci', name: 'store' },
  ebay: { kind: 'fa6', name: 'ebay' },
  etsy: { kind: 'fa6', name: 'etsy' },
  temu: { kind: 'mci', name: 'shopping' },
  shein: { kind: 'text', text: 'S' },
};

const LIGHT_TILES: Record<string, true> = {
  icloud: true,
  'google-one': true,
  onedrive: true,
  'google-cloud': true,
  'microsoft-365': true,
  notion: true,
  figma: true,
  nyt: true,
  wsj: true,
};

export interface BrandIconProps {
  name?: string | null;
  brandId?: string | null;
  category?: string | null;
  size?: number;
  brandImage?: string | null;
  brandColor?: string | null;
}

export function BrandIcon({
  name,
  brandId,
  category,
  size = 40,
  brandImage,
  brandColor,
}: BrandIconProps) {
  const { scheme } = useApp();
  const custom = brandId === 'custom';
  const simpleSlug = brandId?.startsWith('simple:') ? brandId.slice('simple:'.length) : null;
  const simpleEntry = simpleSlug ? simpleIconMeta(simpleSlug) : undefined;
  const brand = custom || simpleSlug ? undefined : (findBrandById(brandId) ?? findBrandByName(name));
  const mappedSlug = simpleSlug ?? (brand && !custom ? simpleIconSlug(brand.id) : null);
  const simpleMeta = simpleEntry ?? (mappedSlug ? simpleIconMeta(mappedSlug) : undefined);
  const simpleHex = simpleMeta?.hex ?? null;
  const autoPlaceholder =
    !brandId && !brand && (!name || name === 'New' || name === 'New subscription');
  const categoryInfo = getCategory(category ?? brand?.category);
  const tile = simpleHex ? simpleIconTile(simpleHex, scheme) : null;
  const background = autoPlaceholder
    ? scheme === 'dark'
      ? '#2A2A2E'
      : '#ECECEA'
    : (tile?.background ??
      brandColor ??
      brand?.color ??
      (scheme === 'dark' ? categoryInfo.darkColor : categoryInfo.color));
  const visual: Visual = brand
    ? (BRAND_VISUALS[brand.id] ?? { kind: 'mci', name: categoryInfo.icon })
    : { kind: 'mci', name: categoryInfo.icon };
  const radius = Math.round(size * 0.28);
  const lightTile = tile ? tile.light : brand ? LIGHT_TILES[brand.id] === true : false;
  const fallbackColor = simpleHex ? `#${simpleHex}` : undefined;
  const simpleIcon = useSimpleIcon(mappedSlug, simpleHex ?? (lightTile ? '000000' : 'FFFFFF'));

  let glyph: ReactNode = null;
  const iconSize = Math.round(size * 0.68);

  if (custom && brandImage) {
    glyph = (
      <Image
        source={{ uri: brandImage }}
        style={{ width: size, height: size, borderRadius: radius }}
        resizeMode="cover"
      />
    );
  } else if (custom) {
    const initial = (name ?? '').trim().slice(0, 1).toUpperCase();
    glyph = (
      <Text
        style={{
          color: '#FFFFFF',
          fontSize: Math.round(size * 0.44),
          fontWeight: '800',
        }}
      >
        {initial || '+'}
      </Text>
    );
  } else if (simpleIcon) {
    glyph = <SvgXml xml={simpleIcon} width={iconSize} height={iconSize} />;
  } else if (autoPlaceholder) {
    glyph = (
      <Ionicons
        name="sparkles"
        size={iconSize}
        color={scheme === 'dark' ? '#F5F5F3' : '#111111'}
      />
    );
  } else if (visual.kind === 'fa6') {
    glyph = (
      <FontAwesome6
        name={visual.name}
        iconStyle="brand"
        size={iconSize}
        color={visual.color ?? fallbackColor ?? '#FFFFFF'}
      />
    );
  } else if (visual.kind === 'mci') {
    glyph = (
      <MaterialCommunityIcons
        name={visual.name as never}
        size={iconSize}
        color={visual.color ?? fallbackColor ?? '#FFFFFF'}
      />
    );
  } else if (visual.kind === 'text') {
    glyph = (
      <Text
        style={{
          color: visual.color ?? fallbackColor ?? '#FFFFFF',
          fontSize: Math.round(size * (visual.sizeFactor ?? 0.56)),
          fontWeight: '800',
        }}
      >
        {visual.text}
      </Text>
    );
  } else if (visual.kind === 'openai') {
    const svgSize = Math.round(size * 0.72);
    glyph = (
      <Svg width={svgSize} height={svgSize} viewBox="0 0 24 24">
        <Path d={OPENAI_PATH} fill="#FFFFFF" />
      </Svg>
    );
  } else if (visual.kind === 'cursor') {
    const svgSize = Math.round(size * 0.72);
    glyph = (
      <Svg width={svgSize} height={svgSize} viewBox="0 0 24 24">
        <Path d={CURSOR_PATH} fill="#FFFFFF" />
      </Svg>
    );
  } else if (visual.kind === 'canva') {
    const svgSize = Math.round(size * 0.74);
    glyph = (
      <Svg width={svgSize} height={svgSize} viewBox="0 0 24 24">
        <Path d={CANVA_PATH} fill="#FFFFFF" />
      </Svg>
    );
  } else if (visual.kind === 'claude') {
    const svgSize = Math.round(size * 0.74);
    glyph = (
      <Svg width={svgSize} height={svgSize} viewBox="0 0 36 36">
        {[0, 45, 90, 135].map((angle) => (
          <G key={angle} transform={`rotate(${angle} 18 18)`}>
            <Line x1={18} y1={5} x2={18} y2={31} stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" />
          </G>
        ))}
      </Svg>
    );
  } else if (visual.kind === 'gemini') {
    const svgSize = Math.round(size * 0.74);
    glyph = (
      <Svg width={svgSize} height={svgSize} viewBox="0 0 24 24">
        <Path
          d="M11.04 19.32Q12 21.51 12 24q0-2.49.93-4.68.96-2.19 2.58-3.81t3.81-2.55Q21.51 12 24 12q-2.49 0-4.68-.93a12.3 12.3 0 0 1-3.81-2.58 12.3 12.3 0 0 1-2.58-3.81Q12 2.49 12 0q0 2.49-.96 4.68-.93 2.19-2.55 3.81a12.3 12.3 0 0 1-3.81 2.58Q2.49 12 0 12q2.49 0 4.68.96 2.19.93 3.81 2.55t2.55 3.81"
          fill="#FFFFFF"
        />
      </Svg>
    );
  } else if (visual.kind === 'perplexity') {
    const svgSize = Math.round(size * 0.72);
    glyph = (
      <Svg width={svgSize} height={svgSize} viewBox="0 0 24 24">
        <Path d={PERPLEXITY_PATH} fill="#FFFFFF" />
      </Svg>
    );
  } else if (visual.kind === 'midjourney') {
    const svgSize = Math.round(size * 0.76);
    glyph = (
      <Svg width={svgSize} height={svgSize} viewBox="0 0 24 24">
        <Path
          d="M5 3c2.4 1.2 5.2 3.5 6.7 6.2.9 1.3 1.5 2.6 1.8 3.8-3-.7-5.8-.5-8.7.4 1.2-1.8 1.6-3.5 1.5-5.3-.1-1.8-.6-3.5-1.3-5.1"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M10 4.5c3.2 1.5 6.3 4.6 7.5 8.4"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={2}
          strokeLinecap="round"
        />
        <Path d="M3 16.6l18-1.1" fill="none" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" />
        <Path
          d="M3 20c1.5-.8 3-.8 4.5 0s3 .8 4.5 0 3-.8 4.5 0 3 .8 4.5 0"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    );
  } else if (visual.kind === 'notion') {
    const svgSize = Math.round(size * 0.72);
    glyph = (
      <Svg width={svgSize} height={svgSize} viewBox="0 0 24 24">
        <Path
          d="M4.459 4.208c.746.606 1.026.56 2.428.466l13.215-.793c.28 0 .047-.28-.046-.326L17.86 1.968c-.42-.326-.98-.7-2.055-.607L3.01 2.295c-.466.046-.56.28-.374.466zm.793 3.08v13.904c0 .747.373 1.027 1.214.98l14.523-.84c.841-.046.935-.56.935-1.167V6.354c0-.606-.233-.933-.748-.887l-15.177.887c-.56.047-.747.327-.747.933zm14.337.745c.093.42 0 .84-.42.888l-.7.14v10.264c-.608.327-1.168.514-1.635.514-.747 0-.935-.234-1.495-.933l-4.577-7.186v6.952L12.21 19s0 .84-1.168.84l-3.222.186c-.093-.186 0-.653.327-.746l.84-.233V9.854L7.822 9.76c-.094-.42.14-1.026.793-1.073l3.456-.233 4.764 7.279v-6.44l-1.215-.139c-.093-.514.28-.887.747-.933zM1.936 1.035l13.31-.98c1.634-.14 2.055-.047 3.082.7l4.249 2.986c.7.513.933.653.933 1.213v16.378c0 1.026-.373 1.634-1.68 1.726l-15.458.934c-.98.047-1.448-.093-1.962-.747l-3.129-4.06c-.56-.747-.793-1.306-.793-1.96V2.667c0-.839.374-1.54 1.448-1.632z"
          fill="#111111"
        />
      </Svg>
    );
  } else if (visual.kind === 'figma') {
    const iconHeight = Math.round(size * 0.72);
    const iconWidth = Math.round(iconHeight * (38 / 57));
    glyph = (
      <Svg width={iconWidth} height={iconHeight} viewBox="0 0 38 57">
        <Path d="M0 9.5A9.5 9.5 0 0 1 9.5 0H19v19H9.5A9.5 9.5 0 0 1 0 9.5z" fill="#F24E1E" />
        <Path d="M19 0h9.5a9.5 9.5 0 1 1 0 19H19V0z" fill="#FF7262" />
        <Path d="M0 28.5A9.5 9.5 0 0 1 9.5 19H19v19H9.5A9.5 9.5 0 0 1 0 28.5z" fill="#A259FF" />
        <Path d="M28.5 19a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19z" fill="#1ABCFE" />
        <Path
          d="M9.5 57c5.247 0 9.5-4.253 9.5-9.5V38H9.5a9.5 9.5 0 0 0 0 19z"
          fill="#0ACF83"
        />
      </Svg>
    );
  } else if (visual.kind === 'google-one') {
    const svgSize = Math.round(size * 0.74);
    glyph = (
      <Svg width={svgSize} height={svgSize} viewBox="0 0 24 24">
        <Path d="M5.5 8.4 11 4.5v4.4l-5.5 3.7z" fill="#FBBC04" />
        <Rect x={10} y={4.5} width={5} height={5.2} rx={0.8} fill="#4285F4" />
        <Rect x={10} y={9.7} width={5} height={5.2} rx={0.8} fill="#EA4335" />
        <Rect x={10} y={14.9} width={5} height={4.7} rx={0.8} fill="#34A853" />
        <Rect x={5.5} y={19.6} width={14} height={1.9} rx={0.95} fill="#34A853" />
      </Svg>
    );
  }

  return (
    <View
      style={[
        styles.tile,
        {
          width: size,
          height: size,
          borderRadius: radius,
          backgroundColor: background,
        },
        lightTile && styles.lightTile,
        scheme === 'dark' && styles.darkTileBorder,
      ]}
    >
      {glyph}
    </View>
  );
}

export function CategoryIcon({ category, size = 20, color }: { category: string; size?: number; color?: string }) {
  const { scheme } = useApp();
  const info = getCategory(category);
  return (
    <MaterialCommunityIcons
      name={info.icon as never}
      size={size}
      color={color ?? (scheme === 'dark' ? info.darkColor : info.color)}
    />
  );
}

const styles = StyleSheet.create({
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOpacity: 0.16,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  lightTile: { borderWidth: 1, borderColor: 'rgba(15, 23, 42, 0.12)' },
  darkTileBorder: { borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.10)' },
});
