import {
  BRANDS,
  CATEGORIES,
  brandsForCategory,
  findBrandByName,
  getCategory,
  normalizeCategory,
  searchBrands,
} from '@/lib/catalog';

describe('normalizeCategory', () => {
  it('maps legacy labels to the catalog labels', () => {
    expect(normalizeCategory('Entertainment')).toBe('Entertainment & Media');
    expect(normalizeCategory('Streaming')).toBe('Entertainment & Media');
    expect(normalizeCategory('AI')).toBe('AI');
    expect(normalizeCategory(undefined)).toBe('Other');
  });
});

describe('findBrandByName', () => {
  it('matches exact names and aliases', () => {
    expect(findBrandByName('ChatGPT Plus')?.id).toBe('chatgpt');
    expect(findBrandByName('OpenAI')?.id).toBe('chatgpt');
    expect(findBrandByName('Claude Pro')?.id).toBe('claude');
    expect(findBrandByName('Anthropic')?.id).toBe('claude');
    expect(findBrandByName('Gemini Advanced')?.id).toBe('gemini');
    expect(findBrandByName('GitHub Copilot')?.id).toBe('copilot');
    expect(findBrandByName('Netflix')?.id).toBe('netflix');
    expect(findBrandByName('Amazon Prime Video')?.id).toBe('amazon-prime');
  });

  it('matches plan suffixes and returns undefined for unknown names', () => {
    expect(findBrandByName('Netflix Premium')?.id).toBe('netflix');
    expect(findBrandByName('Spotify Family')?.id).toBe('spotify');
    expect(findBrandByName('My Local Gym')).toBeUndefined();
    expect(findBrandByName('')).toBeUndefined();
  });
});

describe('brandsForCategory', () => {
  it('filters brands by category and includes AI leaders', () => {
    const ai = brandsForCategory('AI');
    expect(ai.map((brand) => brand.name)).toEqual(
      expect.arrayContaining(['ChatGPT', 'Claude', 'Gemini', 'GitHub Copilot']),
    );
    expect(ai.every((brand) => brand.category === 'AI')).toBe(true);
    expect(brandsForCategory('All')).toHaveLength(BRANDS.length);
    expect(BRANDS.some((brand) => / (Pro|Plus|Premium)$/.test(brand.name))).toBe(false);
  });

  it('covers every catalog category with at least one brand', () => {
    for (const category of CATEGORIES) {
      if (category.label === 'Other') continue;
      expect(brandsForCategory(category.label).length).toBeGreaterThan(0);
    }
  });
});

describe('getCategory', () => {
  it('returns icon and color metadata with an Other fallback', () => {
    expect(getCategory('AI').icon).toBe('creation');
    expect(getCategory('Unknown value').label).toBe('Other');
  });
});

describe('searchBrands', () => {
  it('matches names, aliases, and categories', () => {
    expect(searchBrands('openai').map((brand) => brand.id)).toContain('chatgpt');
    expect(searchBrands('youtube premium').map((brand) => brand.id)).toContain('youtube-premium');
    expect(searchBrands('music').map((brand) => brand.id)).toContain('spotify');
  });

  it('returns every brand for an empty query and none for a miss', () => {
    expect(searchBrands('  ')).toHaveLength(BRANDS.length);
    expect(searchBrands('zzzz')).toEqual([]);
  });
});
