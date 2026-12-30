import { brandsForCategory, searchBrands } from '@/lib/catalog';
import {
  normalizeSimpleIconSvg,
  searchSimpleIcons,
  simpleIconMeta,
  simpleIconSlug,
  simpleIconTile,
} from '@/lib/simple-icons';

describe('Simple Icons CDN support', () => {
  it('maps brands to valid CDN slugs', () => {
    expect(simpleIconSlug('notion')).toBe('notion');
    expect(simpleIconSlug('spotify')).toBe('spotify');
    expect(simpleIconSlug('google-chrome')).toBe('googlechrome');
    expect(simpleIconSlug('unknown-brand')).toBeNull();
  });

  it('normalizes CDN SVG fill and removes embedded styles', () => {
    const xml =
      '<svg viewBox="0 0 24 24"><style>path{fill:#000}</style><path d="M0 0h24v24z"/></svg>';
    expect(normalizeSimpleIconSvg(xml, 'FFFFFF')).toBe(
      '<svg viewBox="0 0 24 24"><path fill="#FFFFFF" d="M0 0h24v24z"/></svg>',
    );
  });

  it('ranks brands alphabetically', () => {
    const names = searchBrands('').map((brand) => brand.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
    expect(names[0]).toBe('1Password');
    const software = brandsForCategory('Software').map((brand) => brand.name);
    expect(software).toEqual([...software].sort((a, b) => a.localeCompare(b)));
  });

  it('ships the full Simple Icons catalog with metadata and colors', () => {
    expect(searchSimpleIcons('').length).toBeGreaterThan(3000);
    const dotenv = searchSimpleIcons('dotenv').find((icon) => icon.slug === 'dotenv');
    expect(dotenv).toMatchObject({ title: '.ENV', hex: 'ECD53F' });
    expect(simpleIconMeta('notion')?.hex).toBe('000000');
  });

  it('derives tile colors from the icon color', () => {
    const yellow = simpleIconTile('ECD53F', 'dark');
    expect(yellow.light).toBe(false);
    expect(yellow.foreground).toBe('#ECD53F');
    expect(yellow.background).not.toBe('#ECD53F');
    const black = simpleIconTile('000000', 'dark');
    expect(black.light).toBe(true);
    expect(black.foreground).toBe('#000000');
  });
});
