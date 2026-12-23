import { DEFAULT_CATEGORIES } from './categories';

const items = [
  ['paneer-tikka', 'Paneer Tikka', 'Smoky tandoor-grilled paneer with peppers, mint chutney and a squeeze of lime.', 345, 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=720&q=82', 'veg', 'starters', true, true],
  ['dahi-ke-kebab', 'Dahi Ke Kebab', 'Silky hung-curd kebabs, gently spiced and crisped golden.', 295, 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=720&q=82', 'veg', 'starters', false, true],
  ['murgh-malai-tikka', 'Murgh Malai Tikka', 'Tender chicken in a delicate cream, cheese and cardamom marinade.', 395, 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=720&q=82', 'non-veg', 'starters', true, false],
  ['dal-makhani', 'Dal Makhani', 'Black lentils simmered overnight with butter, tomato and a touch of cream.', 385, 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=720&q=82', 'veg', 'punjabi', true, true],
  ['paneer-lababdar', 'Paneer Lababdar', 'Paneer in a rich tomato-cashew gravy, finished with kasuri methi.', 425, 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=720&q=82', 'veg', 'punjabi', false, true],
  ['butter-chicken', 'Butter Chicken', 'Our signature tandoori chicken in a mellow, buttery tomato sauce.', 495, 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=720&q=82', 'non-veg', 'punjabi', true, true],
  ['palak-paneer', 'Palak Paneer', 'Fresh spinach, gently spiced and folded around soft paneer with a little cream.', 395, 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=720&q=82', 'veg', 'main-course', false, false],
  ['crispy-chilli-potatoes', 'Crispy Chilli Potatoes', 'Golden potato fingers tossed with chilli, garlic and sesame.', 310, 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=720&q=82', 'veg', 'chinese', false, false],
  ['veg-hakka-noodles', 'Veg Hakka Noodles', 'Wok-tossed noodles with garden vegetables and house-made sauces.', 325, 'https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=720&q=82', 'veg', 'chinese', false, false],
  ['masala-dosa', 'Masala Dosa', 'Golden rice-lentil crepe filled with spiced potato, served with chutneys.', 285, 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=720&q=82', 'veg', 'south-indian', true, false],
  ['puran-poli', 'Puran Poli', 'A Maharashtrian classic: soft flatbread filled with sweet chana dal and jaggery.', 220, 'https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&w=720&q=82', 'veg', 'maharashtrian', false, true],
  ['chicken-dum-biryani', 'Chicken Dum Biryani', 'Aromatic basmati layered with spiced chicken, slow-cooked dum style.', 465, 'https://images.unsplash.com/photo-1563379091339-03246963d96c?auto=format&fit=crop&w=720&q=82', 'non-veg', 'rice-biryani', true, true],
  ['jeera-rice', 'Jeera Rice', 'Long-grain basmati tempered with cumin, ghee and fresh coriander.', 225, 'https://images.unsplash.com/photo-1516684732162-798a0062be99?auto=format&fit=crop&w=720&q=82', 'veg', 'rice-biryani', false, false],
  ['butter-naan', 'Butter Naan', 'Soft, tandoor-baked leavened bread brushed with cultured butter.', 85, 'https://images.unsplash.com/photo-1600628422019-6a1a0e2eeb71?auto=format&fit=crop&w=720&q=82', 'veg', 'roti-naan', false, false],
  ['mango-lassi', 'Mango Lassi', 'Thick, chilled yoghurt blended with Alphonso mango and a hint of cardamom.', 195, 'https://images.unsplash.com/photo-1553909489-cd47e0ef937f?auto=format&fit=crop&w=720&q=82', 'veg', 'beverages', true, false],
  ['gulab-jamun', 'Gulab Jamun', 'Warm khoya dumplings soaked in rose-scented syrup. Two pieces.', 185, 'https://images.unsplash.com/photo-1666190092159-9b62540c5b62?auto=format&fit=crop&w=720&q=82', 'veg', 'desserts', false, true],
];

export const SAMPLE_MENU_ITEMS = items.map(([id, name, description, price, image_url, type, category_slug, bestseller, chef_special]) => ({
  id: `sample-${id}`,
  name,
  description,
  price,
  image_url,
  type,
  category_slug,
  category_name: DEFAULT_CATEGORIES.find((category) => category.slug === category_slug)?.name ?? category_slug,
  bestseller,
  chef_special,
  available: true,
}));

export const SAMPLE_FEATURED_ITEMS = [
  'sample-paneer-tikka',
  'sample-dal-makhani',
  'sample-butter-chicken',
].map((id) => SAMPLE_MENU_ITEMS.find((item) => item.id === id));
