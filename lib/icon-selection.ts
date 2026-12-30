import { findBrandById } from './catalog';

export interface IconChoice {
  brandId: string | null;
  name?: string;
  category?: string;
}

export function iconLabel(value: string): string {
  if (value === 'auto') return 'Automatic';
  if (value === 'custom') return 'Custom';
  return findBrandById(value)?.name ?? value;
}

export function resolveIconChoice(
  value: string,
  options: { category: string; updateName: boolean },
): IconChoice {
  if (value === 'auto') return { brandId: null };
  if (value === 'custom') {
    return { brandId: 'custom', category: options.category || 'Other' };
  }
  const brand = findBrandById(value);
  if (!brand) return { brandId: value };
  return {
    brandId: brand.id,
    ...(options.updateName ? { name: brand.name } : {}),
    category: brand.category,
  };
}
