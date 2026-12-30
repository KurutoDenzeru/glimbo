import { brandsForCategory, searchBrands } from '@/lib/catalog';
import { normalizeSimpleIconSvg, simpleIconSlug } from '@/lib/simple-icons';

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
});
