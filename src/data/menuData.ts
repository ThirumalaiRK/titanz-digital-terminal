// Menu data for TITANZ Fried Chicken
import spicyZinger from '@/assets/spicy-zinger.jpg';
import buffaloWings from '@/assets/buffalo-wings.jpg';
import cajunFries from '@/assets/cajun-fries.jpg';
import spicyDrumsticks from '@/assets/spicy-drumsticks.jpg';
import chickenTenders from '@/assets/chicken-tenders.jpg';
import titanBucket from '@/assets/titan-bucket.jpg';
import loadedFries from '@/assets/loaded-fries.jpg';

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: 'combos' | 'buckets' | 'wings' | 'sides' | 'drinks' | string;
  badge?: 'hot' | 'best-seller' | 'new' | 'spicy';
  heatLevel?: number; // 1-4
  customizations?: {
    name: string;
    price: number;
  }[];
  isAvailable?: boolean;
  basePrepTime?: number;
  batchSettings?: {
    threshold: number;
    buffer: number;
  };
  variants?: {
    name: string;
    price: number;
  }[];
}

export const menuItems: MenuItem[] = [
  {
    id: 'titan-spicy-bucket',
    name: 'Titan Spicy Bucket',
    description: '6 pcs spicy chicken, large cajun fries, 2 biscuits, hot sauce.',
    price: 24.99,
    image: titanBucket,
    category: 'combos',
    badge: 'hot',
    heatLevel: 3,
    customizations: [
      { name: 'Extra Cheese', price: 1.00 },
      { name: 'Extra Spice', price: 0 },
      { name: 'Garlic Mayo Dip', price: 0.50 },
    ],
  },
  {
    id: 'spicy-zinger',
    name: 'Spicy Zinger',
    description: 'Crispy fillet, pickles, titan sauce on brioche bun.',
    price: 8.50,
    image: spicyZinger,
    category: 'combos',
    badge: 'best-seller',
    heatLevel: 2,
    customizations: [
      { name: 'Extra Cheese', price: 1.00 },
      { name: 'Extra Spice', price: 0 },
      { name: 'Bacon', price: 1.50 },
    ],
  },
  {
    id: '6pc-wings',
    name: '6pc Wings',
    description: 'Soy garlic or spicy buffalo glaze.',
    price: 12.00,
    image: buffaloWings,
    category: 'wings',
    heatLevel: 2,
    customizations: [
      { name: 'Ranch Dip', price: 0.50 },
      { name: 'Blue Cheese Dip', price: 0.50 },
      { name: 'Extra Sauce', price: 0 },
    ],
  },
  {
    id: 'cajun-fries',
    name: 'Cajun Fries',
    description: 'Hand-cut, tossed in house spice.',
    price: 4.50,
    image: cajunFries,
    category: 'sides',
    customizations: [
      { name: 'Large Size', price: 1.50 },
      { name: 'Extra Seasoning', price: 0 },
    ],
  },
  {
    id: 'titanz-spicy-drumsticks',
    name: 'Titanz Spicy Drumsticks',
    description: 'Crispy, double-fried drumsticks coated in our signature magma sauce.',
    price: 12.50,
    image: spicyDrumsticks,
    category: 'wings',
    badge: 'spicy',
    heatLevel: 4,
    customizations: [
      { name: 'Extra Cheese', price: 1.00 },
      { name: 'Extra Spice', price: 0 },
      { name: 'Garlic Mayo Dip', price: 0.50 },
    ],
  },
  {
    id: 'crispy-tenders',
    name: 'Crispy Tenders (4pc)',
    description: 'Golden crispy chicken tenders, served with dipping sauce.',
    price: 8.50,
    image: chickenTenders,
    category: 'combos',
    customizations: [
      { name: 'Ranch Dip', price: 0.50 },
      { name: 'Honey Mustard', price: 0.50 },
      { name: 'BBQ Sauce', price: 0 },
    ],
  },
  {
    id: 'loaded-fries',
    name: 'Loaded Magma Fries',
    description: 'Crispy fries topped with cheese curds, chopped tenders, and spicy mayo drizzle.',
    price: 9.99,
    image: loadedFries,
    category: 'sides',
    badge: 'new',
    customizations: [
      { name: 'Extra Cheese', price: 1.50 },
      { name: 'Bacon Bits', price: 1.00 },
    ],
  },
  {
    id: 'inferno-wings',
    name: 'Inferno Wings (8pc)',
    description: '8pc jumbo wings tossed in our signature red dust and ghost pepper glaze.',
    price: 15.99,
    image: buffaloWings,
    category: 'wings',
    badge: 'hot',
    heatLevel: 4,
    customizations: [
      { name: 'Ranch Dip', price: 0.50 },
      { name: 'Cool Down Sauce', price: 0 },
    ],
  },
];

export const categories = [
  { id: 'fried_chicken', name: 'Fried Chicken', icon: '🍗' },
  { id: 'fries', name: 'Fries', icon: '🍟' },
  { id: 'burgers', name: 'Burgers', icon: '🍔' },
  { id: 'loaded_fries', name: 'Loaded Fries', icon: '🍟' },
  { id: 'snacks', name: 'Snacks', icon: '🥨' },
  { id: 'bread_omelette', name: 'Bread Omelette', icon: '🍳' },
  { id: 'maggie', name: 'Maggie', icon: '🍜' },
  { id: 'korean_noodles', name: 'Korean Noodles', icon: '🍜' },
  { id: 'wraps', name: 'Wraps', icon: '🌯' },
  { id: 'momos', name: 'Momos', icon: '🥟' },
  { id: 'sandwiches', name: 'Sandwiches', icon: '🥪' },
  { id: 'budget_bites', name: 'Budget Bites', icon: '💰' },
  { id: 'mojitos', name: 'Mojitos', icon: '🍹' },
  { id: 'shakes', name: 'Thick Shakes', icon: '🥤' },
  { id: 'combos', name: 'Combos', icon: '🍱' },
  { id: 'specials', name: 'Specials', icon: '🔥' },
  { id: 'desserts', name: 'Desserts', icon: '🍩' },
] as const;
