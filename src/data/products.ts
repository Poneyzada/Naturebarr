export interface FlavorData {
  id: string;
  index: number;
  name: string;
  shortName: string;
  twoLine: [string, string];
  subtitle: string;
  hue: string;
  cardHue: string;
  backTint: string;
  accentHex: string;
  wrapperImg: string;
  bar3dImg: string;
  boxImg: string;
  ingredientImg: string;
  protein: string;
  proteinNum: number;
  vdProtein: string;
  kcal: string;
  carbs: string;
  fat: string;
  fiber: string;
  sodium: string;
  ingredients: string;
  allergens: string;
  boxPrice: number;
  promoPrice: number;
  trayColor: string;
  unitCount: number;
  barcode: string;
  isSortida?: boolean;
}

export const FLAVORS: FlavorData[] = [
  {
    id: 'amendoim',
    index: 0,
    name: 'AMENDOIM',
    shortName: 'Amendoim',
    twoLine: ['AMENDOIM', '& AMÊNDOAS'],
    subtitle: '18g de proteína · Whey Isolado & Mel',
    hue: '#cfa05a',
    cardHue: '#c89b5a',
    backTint: '#c1904b',
    accentHex: '#e6a83a',
    wrapperImg: '/assets/wrappers/bar-amendoim.jpg',
    bar3dImg: '/assets/bars-3d/bar3d-amendoim.png',
    boxImg: '/assets/naturebarr/amendoim.png',
    ingredientImg: '/assets/ingredients/amendoim.png',
    protein: '18g',
    proteinNum: 18,
    vdProtein: '24%',
    kcal: '297 kcal',
    carbs: '20g',
    fat: '16g',
    fiber: '1,8g',
    sodium: '26mg',
    ingredients:
      'Manteiga de amendoim, aveia sem glúten, whey protein isolado, sementes de girassol, mel, amêndoas laminadas e coco ralado.',
    allergens: 'CONTÉM AMENDOIM E AMÊNDOAS. SEM LACTOSE. NÃO CONTÉM GLÚTEN.',
    boxPrice: 132.89,
    promoPrice: 106.32,
    trayColor: '#8d5b24',
    unitCount: 12,
    barcode: '7 898 7124 0018 4',
  },
  {
    id: 'frutas-vermelhas',
    index: 1,
    name: 'FRUTAS VERMELHAS',
    shortName: 'Frutas Vermelhas',
    twoLine: ['FRUTAS', 'VERMELHAS'],
    subtitle: '15g de proteína · Cranberry, Whey Isolado & Mel',
    hue: '#b7798e',
    cardHue: '#bc8195',
    backTint: '#a9687d',
    accentHex: '#d94874',
    wrapperImg: '/assets/wrappers/bar-frutas-vermelhas.jpg',
    bar3dImg: '/assets/bars-3d/bar3d-frutas-vermelhas.png',
    boxImg: '/assets/naturebarr/frutas-vermelhas.png',
    ingredientImg: '/assets/ingredients/cranberry.png',
    protein: '15g',
    proteinNum: 15,
    vdProtein: '20%',
    kcal: '326 kcal',
    carbs: '24g',
    fat: '19g',
    fiber: '4,4g',
    sodium: '10mg',
    ingredients:
      'Manteiga de amendoim, aveia sem glúten, cranberry desidratado, whey protein isolado, sementes de girassol, amêndoas, coco ralado e mel.',
    allergens: 'CONTÉM AMENDOIM E AMÊNDOAS. SEM LACTOSE. NÃO CONTÉM GLÚTEN.',
    boxPrice: 132.89,
    promoPrice: 106.32,
    trayColor: '#9c2343',
    unitCount: 12,
    barcode: '7 898 7124 0025 2',
  },
  {
    id: 'torta-de-maca',
    index: 2,
    name: 'TORTA DE MAÇÃ',
    shortName: 'Torta de Maçã',
    twoLine: ['TORTA DE', 'MAÇÃ'],
    subtitle: '18g de proteína · Maçã, Canela & Mel',
    hue: '#8da46b',
    cardHue: '#92a971',
    backTint: '#7b9259',
    accentHex: '#7cb342',
    wrapperImg: '/assets/wrappers/bar-torta-de-maca.jpg',
    bar3dImg: '/assets/bars-3d/bar3d-torta-de-maca.png',
    boxImg: '/assets/naturebarr/torta-de-maca.png',
    ingredientImg: '/assets/ingredients/maca.png',
    protein: '18g',
    proteinNum: 18,
    vdProtein: '24%',
    kcal: '296 kcal',
    carbs: '26g',
    fat: '15g',
    fiber: '2,3g',
    sodium: '26mg',
    ingredients:
      'Manteiga de amendoim, aveia sem glúten, whey protein isolado, maçã desidratada em pedaços, sementes de girassol, canela em pó e mel.',
    allergens: 'CONTÉM AMENDOIM. SEM LACTOSE. NÃO CONTÉM GLÚTEN.',
    boxPrice: 132.89,
    promoPrice: 106.32,
    trayColor: '#527828',
    unitCount: 12,
    barcode: '7 898 7124 0032 0',
  },
  {
    id: 'chocolate',
    index: 3,
    name: 'CHOCOLATE',
    shortName: 'Chocolate',
    twoLine: ['CHOCOLATE', '55% CACAU'],
    subtitle: '15g de proteína · Cacau 55%, Chia & Mel',
    hue: '#9f7f6b',
    cardHue: '#a68773',
    backTint: '#8d6d5a',
    accentHex: '#c67c3b',
    wrapperImg: '/assets/wrappers/bar-chocolate.jpg',
    bar3dImg: '/assets/bars-3d/bar3d-chocolate.png',
    boxImg: '/assets/naturebarr/chocolate.png',
    ingredientImg: '/assets/ingredients/chocolate.png',
    protein: '15g',
    proteinNum: 15,
    vdProtein: '20%',
    kcal: '337 kcal',
    carbs: '24g',
    fat: '20g',
    fiber: '4,4g',
    sodium: '19mg',
    ingredients:
      'Manteiga de amendoim, aveia sem glúten, chocolate 55% cacau, whey protein isolado, coco ralado, sementes de girassol, abóbora, mel e chia.',
    allergens: 'CONTÉM AMENDOIM. SEM LACTOSE. NÃO CONTÉM GLÚTEN.',
    boxPrice: 132.89,
    promoPrice: 106.32,
    trayColor: '#543523',
    unitCount: 12,
    barcode: '7 898 7124 0049 8',
  },
];

export const CAIXA_SORTIDA: FlavorData = {
  id: 'sortida',
  index: 4,
  name: 'CAIXA SORTIDA',
  shortName: 'Sortida',
  twoLine: ['CAIXA', 'SORTIDA'],
  subtitle: '12 unidades · 3 barras de cada sabor',
  hue: '#90b8af',
  cardHue: '#92bab1',
  backTint: '#7a9e96',
  accentHex: '#84b838',
  wrapperImg: '/assets/wrappers/bar-sortida.jpg',
  bar3dImg: '/assets/bars-3d/bar3d-sortida.png',
  boxImg: '/assets/naturebarr/sortida-cutout.png',
  ingredientImg: '/assets/ingredients/mel.png',
  protein: '15–18g',
  proteinNum: 18,
  vdProtein: '24%',
  kcal: '296–337 kcal',
  carbs: '20–26g',
  fat: '15–20g',
  fiber: '1,8–4,4g',
  sodium: '10–26mg',
  ingredients:
    '3x Amendoim, 3x Frutas Vermelhas, 3x Torta de Maçã e 3x Chocolate. Todas com Whey Protein Isolado, adoçadas com mel, sem lactose e sem glúten.',
  allergens: 'CONTÉM AMENDOIM E AMÊNDOAS. SEM LACTOSE. NÃO CONTÉM GLÚTEN.',
  boxPrice: 139.0,
  promoPrice: 111.2,
  trayColor: '#67a12b',
  unitCount: 12,
  barcode: '7 898 7124 0056 6',
  isSortida: true,
};

export const SHOP_PRODUCTS: FlavorData[] = [
  FLAVORS[0],
  FLAVORS[1],
  FLAVORS[2],
  CAIXA_SORTIDA,
  FLAVORS[3],
];

export const INGREDIENT_BITS = [
  { id: 'amendoim', src: '/assets/ingredients/amendoim.png', flavorIdx: 0 },
  { id: 'cranberry', src: '/assets/ingredients/cranberry.png', flavorIdx: 1 },
  { id: 'maca', src: '/assets/ingredients/maca.png', flavorIdx: 2 },
  { id: 'chocolate', src: '/assets/ingredients/chocolate.png', flavorIdx: 3 },
  { id: 'mel', src: '/assets/ingredients/mel.png', flavorIdx: -1 },
  { id: 'aveia', src: '/assets/ingredients/aveia.png', flavorIdx: -1 },
];

export const KIT_DISCOUNT = 45.0;

export interface InsideStep {
  num: string;
  headline: [string, string];
  caption: [string, string];
  targetRotY: number;
  icon: 'leaf' | 'droplet' | 'box' | 'bolt';
}

export function getInsideSteps(flavor: FlavorData): InsideStep[] {
  return [
    {
      num: '01',
      headline: ['PROTEÍNA', 'DE VERDADE'],
      caption: [
        `${flavor.protein.toUpperCase()} DE WHEY ISOLADO POR BARRA (60G).`,
        'SEM LACTOSE. SEM GLÚTEN.',
      ],
      targetRotY: 0,
      icon: 'leaf',
    },
    {
      num: '02',
      headline: ['ADOÇADO', 'COM MEL'],
      caption: [
        'MEL PURO, AVEIA E CASTANHAS REAIS.',
        'ZERO AÇÚCAR REFINADO. 0% TRANS.',
      ],
      targetRotY: Math.PI,
      icon: 'droplet',
    },
    {
      num: '03',
      headline: ['CAIXA COM', '12 BARRAS'],
      caption: [
        'DISPLAY PRÁTICO PARA A ROTINA.',
        'OU CAIXA SORTIDA: 3 DE CADA SABOR.',
      ],
      targetRotY: Math.PI * 2,
      icon: 'box',
    },
    {
      num: '04',
      headline: flavor.twoLine,
      caption: [
        `${flavor.protein.toUpperCase()} PROTEÍNA · ${flavor.kcal.toUpperCase()}.`,
        'ENERGIA LIMPA NO SEU DIA.',
      ],
      targetRotY: Math.PI * 4,
      icon: 'bolt',
    },
  ];
}

export function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}
