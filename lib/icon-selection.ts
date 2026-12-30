import { findBrandById } from './catalog';
import { inferCategory } from './merchant';
import { simpleIconMeta } from './simple-icons';

export interface IconChoice {
  brandId: string | null;
  name?: string;
  category?: string;
}

export function iconLabel(value: string): string {
  if (value === 'auto') return 'Automatic';
  if (value === 'custom') return 'Custom';
  if (value.startsWith('simple:')) {
    return simpleIconMeta(value.slice(7))?.title ?? value.slice(7);
  }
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
  if (value.startsWith('simple:')) {
    const meta = simpleIconMeta(value.slice(7));
    return {
      brandId: value,
      ...(options.updateName && meta ? { name: meta.title } : {}),
      category: inferCategory(meta?.title ?? '') ?? 'Other',
    };
  }
  const brand = findBrandById(value);
  if (!brand) return { brandId: value };
  return {
    brandId: brand.id,
    ...(options.updateName ? { name: brand.name } : {}),
    category: brand.category,
  };
}
