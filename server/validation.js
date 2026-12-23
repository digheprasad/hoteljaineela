import { z } from 'zod';

const imageUrl = z.string().trim().max(1000).refine(
  (value) => value === '' || value.startsWith('/uploads/') || /^https?:\/\/\S+$/i.test(value),
  'Image must be an HTTP(S) URL or an uploaded image path.',
);

export const foodSchema = z.object({
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().min(5).max(500),
  price: z.coerce.number().finite().min(0).max(100000),
  image_url: imageUrl,
  type: z.enum(['veg', 'non-veg']),
  category_id: z.coerce.number().int().positive(),
  bestseller: z.boolean().default(false),
  chef_special: z.boolean().default(false),
  available: z.boolean().default(true),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(50),
  description: z.string().trim().max(160).default(''),
  sort_order: z.coerce.number().int().min(0).max(1000).default(0),
});

export const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(128),
});
