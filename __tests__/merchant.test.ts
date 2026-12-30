import { cleanMerchantName, inferCategory, merchantTilt } from '@/lib/merchant';

describe('merchant helpers', () => {
  it('cleans bank-style descriptions', () => {
    expect(cleanMerchantName('  Netflix #1234   ')).toBe('Netflix');
    expect(cleanMerchantName('ACME (415) 555-1212 998877')).toBe('ACME');
  });

  it('infers a category from the merchant name', () => {
    expect(inferCategory('Netflix Premium')).toBe('Entertainment & Media');
    expect(inferCategory('Xbox Game Pass')).toBe('Gaming');
    expect(inferCategory('Unknown Local Shop')).toBeNull();
  });

  it('keeps a stable tilt per merchant', () => {
    expect(merchantTilt('Netflix')).toBe(merchantTilt('Netflix #1234'));
    expect(['-7deg', '7deg']).toContain(merchantTilt('Spotify'));
  });
});
