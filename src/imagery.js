// Local editorial photographs are illustrative, not photographs of the actual goods.
export const editorial = Object.freeze({
  collection: '/images/editorial-collection.webp',
  flour: '/images/editorial-flour.webp',
  laddu: '/images/editorial-laddu.webp',
  podi: '/images/editorial-podi.webp',
  masala: '/images/editorial-masala.webp',
  kitchen: '/images/editorial-kitchen.webp',
});
const bySlug = {
  'instant-flour-mix': editorial.flour,
  laddus: editorial.laddu,
  'ready-mix-podi': editorial.podi,
  'homemade-masala': editorial.masala,
  'combo-packs': editorial.collection,
};
const legacy =
  /^\/images\/(nutrition|sweets|homemade|nuts|combo|hero(?:-small)?|story|instant-flour-mix|laddus|ready-mix-podi|homemade-masala|combo-packs)\.(webp|svg)$/i;
export function realImage(src) {
  return (
    typeof src === 'string' &&
    !!src.trim() &&
    !legacy.test(src) &&
    src !== '/image-placeholder.svg'
  );
}
export function categoryImage(category) {
  // The deployed flour category has an unrelated uploaded laptop photo.
  if (category?.slug === 'instant-flour-mix') return editorial.flour;
  return realImage(category?.image)
    ? category.image
    : bySlug[category?.slug] || editorial.collection;
}
export function productImage(product) {
  const actual = product?.images?.find(realImage);
  if (actual) return { src: actual, illustrative: false };
  return fallbackProductImage(product);
}
export function fallbackProductImage(product) {
  const serving = {
    'multimillet-dosa-mix': 'dosa',
    'peanut-laddus': 'laddu',
    'health-mix': 'flour',
    'sambar-masala': 'masala',
    'kari-leaf-rice-mix-podi': 'podi',
  }[product?.slug];
  if (serving)
    return { src: '/images/pantry-' + serving + '.webp', illustrative: true };
  const name = String(product?.categoryName || '').toLowerCase();
  return {
    src:
      product?.type === 'combo'
        ? editorial.collection
        : /laddu|sweet/.test(name)
          ? editorial.laddu
          : /podi/.test(name)
            ? editorial.podi
            : /masala/.test(name)
              ? editorial.masala
              : /flour|nutrition|mix/.test(name)
                ? editorial.flour
                : undefined,
    illustrative: true,
  };
}
export function localSet(src) {
  return Object.values(editorial).includes(src)
    ? `${src.replace('.webp', '-small.webp')} 384w, ${src} 764w`
    : undefined;
}

const tiles = {
  'instant-flour-mix': ['flour', 'Flour mixes'],
  laddus: ['laddu', 'Laddus'],
  'ready-mix-podi': ['podi', 'Ready-mix podis'],
  'homemade-masala': ['masala', 'Homemade masalas'],
  'combo-packs': ['bag', 'Combo packs'],
};
const originalNames = [
  'Instant Flour Mix Items',
  'Laddus Types',
  'Ready Mix Podi Items',
  'Homemade Masala Items',
  'Combo Packs',
];
export function categoryLabel(category) {
  return originalNames.includes(category.name)
    ? tiles[category.slug]?.[1] || category.name
    : category.name;
}
export function categoryTile(category) {
  const tile = tiles[category.slug]?.[0];
  if (category.slug === 'instant-flour-mix') return '/images/pantry-flour.webp';
  return !realImage(category.image) && tile
    ? '/images/pantry-' + tile + '.webp'
    : categoryImage(category);
}

export function shortCategoryLabel(name) {
  const i = originalNames.indexOf(name);
  return i < 0 ? (name || 'Products') : Object.values(tiles)[i][1];
}
