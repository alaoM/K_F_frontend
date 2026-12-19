export const FASHION_MATERIALS = [
  'Cotton',
  'Ankara',
  'Adire',
  'Aso-Oke',
  'Lace',
  'Silk',
  'Linen',
  'Denim',
  'Leather',
  'Chiffon',
  'Velvet',
  'Polyester',
  'Wool',
  'Suede',
  'Synthetic / Blend',
] as const;

export type FashionMaterial = (typeof FASHION_MATERIALS)[number];
