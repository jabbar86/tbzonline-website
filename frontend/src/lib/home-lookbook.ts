import type { ProductCard } from './types';

export const HERO_IMAGE = '/home/hero.png';

export const LOOKBOOK_ARRIVALS: ProductCard[] = [
  look('aisha-embroidered-lawn', 'Aisha Embroidered Lawn', '4999', '/home/arr-aisha.png'),
  look('meher-chiffon-dupatta-set', 'Meher Chiffon Dupatta Set', '3299', '/home/arr-meher.png'),
  look('zara-festive-anarkali', 'Zara Festive Anarkali', '7499', '/home/arr-zara.png'),
  look('noor-silk-sharara-set', 'Noor Silk Sharara Set', '5999', '/home/arr-noor.png'),
];

export const LOOKBOOK_BESTSELLERS: ProductCard[] = [
  look('royal-velvet-collection', 'Royal Velvet Collection', '8999', '/home/best-royal.png'),
  look('nayab-cotton-printed-set', 'Nayab Cotton Printed Set', '3499', '/home/best-nayab.png'),
  look('pearl-organza-dupatta-set', 'Pearl Organza Dupatta Set', '6299', '/home/best-pearl.png'),
  look('silk-gharara-ensemble', 'Silk Gharara Ensemble', '9499', '/home/best-silk.png'),
];

export function withLookbook(
  live: ProductCard[],
  fallback: ProductCard[],
): ProductCard[] {
  const withPhotos = live.filter((product) => product.thumbnail);
  return withPhotos.length >= 4
    ? withPhotos.slice(0, 4)
    : [...withPhotos, ...fallback].slice(0, 4);
}

function look(
  slug: string,
  name: string,
  sellingPrice: string,
  thumbnail: string,
): ProductCard {
  return {
    id: slug,
    name,
    slug,
    sellingPrice,
    compareAtPrice: null,
    sku: slug.toUpperCase(),
    stockQty: 1,
    // Editorial lookbook tiles, not catalogue rows — never badge them sold out.
    trackInventory: false,
    lowStockThreshold: 0,
    isFeatured: false,
    category: null,
    thumbnail,
  };
}
