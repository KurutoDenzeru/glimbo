import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import type { ReactNode } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import Svg, { G, Line, Path, Rect } from 'react-native-svg';
import { useApp } from '@/lib/app-context';
import { findBrandById, findBrandByName, getCategory } from '@/lib/catalog';

const PERPLEXITY_PATH =
  'M22.3977 7.0896h-2.3106V.0676l-7.5094 6.3542V.1577h-1.1554v6.1966L4.4904 0v7.0896H1.6023v10.3976h2.8882V24l6.932-6.3591v6.2005h1.1554v-6.0469l6.9318 6.1807v-6.4879h2.8882V7.0896zm-3.4657-4.531v4.531h-5.355l5.355-4.531zm-13.2862.0676 4.8691 4.4634H5.6458V2.6262zM2.7576 16.332V8.245h7.8476l-6.1149 6.1147v1.9723H2.7576zm2.8882 5.0404v-3.8852h.0001v-2.6488l5.7763-5.7764v7.0111l-5.7764 5.2993zm12.7086.0248-5.7766-5.1509V9.0618l5.7766 5.7766v6.5588zm2.8882-5.0652h-1.733v-1.9723L13.3948 8.245h7.8478v8.087z';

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
  | { kind: 'google-one' };

const BRAND_VISUALS: Record<string, Visual> = {
  chatgpt: { kind: 'openai' },
  claude: { kind: 'claude' },
  gemini: { kind: 'gemini' },
  copilot: { kind: 'fa6', name: 'github' },
  perplexity: { kind: 'perplexity' },
  midjourney: { kind: 'midjourney' },
  cursor: { kind: 'mci', name: 'cursor-default-click' },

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
  canva: { kind: 'text', text: 'C' },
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
  const brand = custom ? undefined : (findBrandById(brandId) ?? findBrandByName(name));
  const categoryInfo = getCategory(category ?? brand?.category);
  const background =
    brandColor ?? brand?.color ?? (scheme === 'dark' ? categoryInfo.darkColor : categoryInfo.color);
  const visual: Visual = brand
    ? (BRAND_VISUALS[brand.id] ?? { kind: 'mci', name: categoryInfo.icon })
    : { kind: 'mci', name: categoryInfo.icon };
  const radius = Math.round(size * 0.28);
  const lightTile = brand ? LIGHT_TILES[brand.id] === true : false;

  let glyph: ReactNode = null;
  const iconSize = Math.round(size * 0.54);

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
  } else if (visual.kind === 'fa6') {
    glyph = (
      <FontAwesome6
        name={visual.name}
        iconStyle="brand"
        size={iconSize}
        color={visual.color ?? '#FFFFFF'}
      />
    );
  } else if (visual.kind === 'mci') {
    glyph = (
      <MaterialCommunityIcons
        name={visual.name as never}
        size={iconSize}
        color={visual.color ?? '#FFFFFF'}
      />
    );
  } else if (visual.kind === 'text') {
    glyph = (
      <Text
        style={{
          color: visual.color ?? '#FFFFFF',
          fontSize: Math.round(size * (visual.sizeFactor ?? 0.44)),
          fontWeight: '800',
        }}
      >
        {visual.text}
      </Text>
    );
  } else if (visual.kind === 'openai') {
    const svgSize = Math.round(size * 0.62);
    glyph = (
      <Svg width={svgSize} height={svgSize} viewBox="0 0 36 36">
        {[0, 60, 120].map((angle) => (
          <G key={angle} transform={`rotate(${angle} 18 18)`}>
            <Rect x={15} y={4} width={6} height={28} rx={3} fill="#FFFFFF" />
          </G>
        ))}
      </Svg>
    );
  } else if (visual.kind === 'claude') {
    const svgSize = Math.round(size * 0.64);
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
    const svgSize = Math.round(size * 0.64);
    glyph = (
      <Svg width={svgSize} height={svgSize} viewBox="0 0 24 24">
        <Path
          d="M11.04 19.32Q12 21.51 12 24q0-2.49.93-4.68.96-2.19 2.58-3.81t3.81-2.55Q21.51 12 24 12q-2.49 0-4.68-.93a12.3 12.3 0 0 1-3.81-2.58 12.3 12.3 0 0 1-2.58-3.81Q12 2.49 12 0q0 2.49-.96 4.68-.93 2.19-2.55 3.81a12.3 12.3 0 0 1-3.81 2.58Q2.49 12 0 12q2.49 0 4.68.96 2.19.93 3.81 2.55t2.55 3.81"
          fill="#FFFFFF"
        />
      </Svg>
    );
  } else if (visual.kind === 'perplexity') {
    const svgSize = Math.round(size * 0.62);
    glyph = (
      <Svg width={svgSize} height={svgSize} viewBox="0 0 24 24">
        <Path d={PERPLEXITY_PATH} fill="#FFFFFF" />
      </Svg>
    );
  } else if (visual.kind === 'midjourney') {
    const svgSize = Math.round(size * 0.66);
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
    const svgSize = Math.round(size * 0.62);
    glyph = (
      <Svg width={svgSize} height={svgSize} viewBox="0 0 24 24">
        <Path
          d="M4.459 4.208c.746.606 1.026.56 2.428.466l13.215-.793c.28 0 .047-.28-.046-.326L17.86 1.968c-.42-.326-.98-.7-2.055-.607L3.01 2.295c-.466.046-.56.28-.374.466zm.793 3.08v13.904c0 .747.373 1.027 1.214.98l14.523-.84c.841-.046.935-.56.935-1.167V6.354c0-.606-.233-.933-.748-.887l-15.177.887c-.56.047-.747.327-.747.933zm14.337.745c.093.42 0 .84-.42.888l-.7.14v10.264c-.608.327-1.168.514-1.635.514-.747 0-.935-.234-1.495-.933l-4.577-7.186v6.952L12.21 19s0 .84-1.168.84l-3.222.186c-.093-.186 0-.653.327-.746l.84-.233V9.854L7.822 9.76c-.094-.42.14-1.026.793-1.073l3.456-.233 4.764 7.279v-6.44l-1.215-.139c-.093-.514.28-.887.747-.933zM1.936 1.035l13.31-.98c1.634-.14 2.055-.047 3.082.7l4.249 2.986c.7.513.933.653.933 1.213v16.378c0 1.026-.373 1.634-1.68 1.726l-15.458.934c-.98.047-1.448-.093-1.962-.747l-3.129-4.06c-.56-.747-.793-1.306-.793-1.96V2.667c0-.839.374-1.54 1.448-1.632z"
          fill="#111111"
        />
      </Svg>
    );
  } else if (visual.kind === 'figma') {
    const iconHeight = Math.round(size * 0.66);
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
    const svgSize = Math.round(size * 0.68);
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
  tile: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  lightTile: { borderWidth: 1, borderColor: 'rgba(15, 23, 42, 0.12)' },
  darkTileBorder: { borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.10)' },
});
