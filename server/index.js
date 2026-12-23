import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import multer from 'multer';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { randomUUID } from 'node:crypto';
import { db } from './database.js';
import { clearAdminCookie, createAdminToken, requireAdmin, setAdminCookie } from './auth.js';
import { categorySchema, foodSchema, loginSchema } from './validation.js';

const app = express();
const port = Number(process.env.PORT || 3001);
const uploadDirectory = path.resolve(process.cwd(), process.env.UPLOAD_DIR || './server/uploads');
fs.mkdirSync(uploadDirectory, { recursive: true });

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET must be set to a random value of at least 32 characters.');
}

if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
  if (process.env.ADMIN_PASSWORD.length < 12) {
    throw new Error('ADMIN_PASSWORD must contain at least 12 characters.');
  }
  const adminEmail = process.env.ADMIN_EMAIL.trim().toLowerCase();
  const existingAdmin = db.prepare('SELECT id FROM admins WHERE email = ?').get(adminEmail);
  if (!existingAdmin) {
    const hash = bcrypt.hashSync(process.env.ADMIN_PASSWORD, 12);
    db.prepare('INSERT INTO admins (email, password_hash) VALUES (?, ?)').run(adminEmail, hash);
  }
} else {
  console.warn('Admin account not seeded. Set ADMIN_EMAIL and ADMIN_PASSWORD in the server environment.');
}

app.disable('x-powered-by');
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());
app.use('/uploads', express.static(uploadDirectory, { maxAge: '7d', immutable: true }));

const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim());
const requireTrustedOrigin = (req, res, next) => {
  const origin = req.get('origin');
  if (!origin || !allowedOrigins.includes(origin)) {
    return res.status(403).json({ error: 'Request origin is not allowed.' });
  }
  return next();
};
app.use((req, res, next) => {
  const origin = req.get('origin');
  if (origin && allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Vary', 'Origin');
  }
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    return res.sendStatus(204);
  }
  return next();
});

const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false });
const itemColumns = `
  f.id, f.name, f.description, f.price, f.image_url, f.type, f.category_id,
  f.bestseller, f.chef_special, f.available, c.name AS category_name, c.slug AS category_slug
`;
const toFoodItem = (item) => ({
  ...item,
  bestseller: Boolean(item.bestseller),
  chef_special: Boolean(item.chef_special),
  available: Boolean(item.available),
});
const sendValidationError = (res, error) => res.status(400).json({
  error: 'Please check the submitted information.',
  details: error.issues.map((issue) => ({ field: issue.path.join('.'), message: issue.message })),
});

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

app.get('/api/categories', (_req, res) => {
  const categories = db.prepare(`
    SELECT c.id, c.slug, c.name, c.description, c.sort_order,
      COUNT(f.id) AS item_count
    FROM categories c LEFT JOIN food_items f ON f.category_id = c.id
    GROUP BY c.id ORDER BY c.sort_order, c.name
  `).all();
  res.json(categories);
});

app.get('/api/menu', (req, res) => {
  const category = typeof req.query.category === 'string' ? req.query.category : '';
  const search = typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 80) : '';
  const items = db.prepare(`
    SELECT ${itemColumns}
    FROM food_items f JOIN categories c ON c.id = f.category_id
    WHERE (? = '' OR c.slug = ?)
      AND (? = '' OR f.name LIKE ? OR f.description LIKE ?)
    ORDER BY c.sort_order, f.bestseller DESC, f.name
  `).all(category, category, search, `%${search}%`, `%${search}%`).map(toFoodItem);
  res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
  res.json(items);
});

app.get('/api/featured', (_req, res) => {
  const items = db.prepare(`
    SELECT ${itemColumns}
    FROM food_items f JOIN categories c ON c.id = f.category_id
    WHERE f.available = 1 AND (f.bestseller = 1 OR f.chef_special = 1)
    ORDER BY f.chef_special DESC, f.bestseller DESC LIMIT 4
  `).all().map(toFoodItem);
  res.json(items);
});

app.post('/api/admin/login', requireTrustedOrigin, loginLimiter, (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return sendValidationError(res, parsed.error);
  const admin = db.prepare('SELECT * FROM admins WHERE email = ?').get(parsed.data.email.toLowerCase());
  if (!admin || !bcrypt.compareSync(parsed.data.password, admin.password_hash)) {
    return res.status(401).json({ error: 'Email or password is incorrect.' });
  }
  setAdminCookie(res, createAdminToken(admin));
  return res.json({ email: admin.email });
});

app.post('/api/admin/logout', requireTrustedOrigin, (_req, res) => {
  clearAdminCookie(res);
  res.status(204).end();
});

app.get('/api/admin/session', (req, res) => {
  const token = req.cookies.saffron_admin;
  if (!token) return res.json({ authenticated: false });
  try {
    const admin = jwt.verify(token, process.env.JWT_SECRET);
    return res.json({ authenticated: true, email: admin.email });
  } catch {
    clearAdminCookie(res);
    return res.json({ authenticated: false });
  }
});

app.get('/api/admin/stats', requireAdmin, (_req, res) => {
  const stats = db.prepare(`
    SELECT COUNT(*) AS total,
      SUM(CASE WHEN available = 1 THEN 1 ELSE 0 END) AS available,
      SUM(CASE WHEN available = 0 THEN 1 ELSE 0 END) AS unavailable,
      SUM(CASE WHEN bestseller = 1 THEN 1 ELSE 0 END) AS bestsellers
    FROM food_items
  `).get();
  res.json({
    ...stats,
    categories: db.prepare('SELECT COUNT(*) AS count FROM categories').get().count,
  });
});

app.get('/api/admin/settings', requireAdmin, (_req, res) => {
  const defaultOrigin = allowedOrigins[0] || 'http://localhost:5173';
  res.json({ menu_url: process.env.PUBLIC_MENU_URL || `${defaultOrigin}/menu` });
});

app.get('/api/admin/items', requireAdmin, (_req, res) => {
  const items = db.prepare(`
    SELECT ${itemColumns} FROM food_items f JOIN categories c ON c.id = f.category_id
    ORDER BY f.updated_at DESC, f.id DESC
  `).all().map(toFoodItem);
  res.json(items);
});

app.post('/api/admin/items', requireAdmin, requireTrustedOrigin, (req, res) => {
  const parsed = foodSchema.safeParse(req.body);
  if (!parsed.success) return sendValidationError(res, parsed.error);
  const item = parsed.data;
  const categoryExists = db.prepare('SELECT id FROM categories WHERE id = ?').get(item.category_id);
  if (!categoryExists) return res.status(400).json({ error: 'Choose a valid food category.' });
  const result = db.prepare(`
    INSERT INTO food_items
      (name, description, price, image_url, type, category_id, bestseller, chef_special, available, updated_at)
    VALUES (@name, @description, @price, @image_url, @type, @category_id, @bestseller, @chef_special, @available, CURRENT_TIMESTAMP)
  `).run({ ...item, bestseller: Number(item.bestseller), chef_special: Number(item.chef_special), available: Number(item.available) });
  const created = db.prepare(`
    SELECT ${itemColumns} FROM food_items f JOIN categories c ON c.id = f.category_id WHERE f.id = ?
  `).get(result.lastInsertRowid);
  res.status(201).json(toFoodItem(created));
});

app.put('/api/admin/items/:id', requireAdmin, requireTrustedOrigin, (req, res) => {
  const id = Number(req.params.id);
  const parsed = foodSchema.safeParse(req.body);
  if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: 'Invalid menu item.' });
  if (!parsed.success) return sendValidationError(res, parsed.error);
  if (!db.prepare('SELECT id FROM food_items WHERE id = ?').get(id)) {
    return res.status(404).json({ error: 'Menu item not found.' });
  }
  const item = parsed.data;
  if (!db.prepare('SELECT id FROM categories WHERE id = ?').get(item.category_id)) {
    return res.status(400).json({ error: 'Choose a valid food category.' });
  }
  db.prepare(`
    UPDATE food_items SET name=@name, description=@description, price=@price, image_url=@image_url,
      type=@type, category_id=@category_id, bestseller=@bestseller, chef_special=@chef_special,
      available=@available, updated_at=CURRENT_TIMESTAMP WHERE id=@id
  `).run({
    ...item, id, bestseller: Number(item.bestseller), chef_special: Number(item.chef_special), available: Number(item.available),
  });
  const updated = db.prepare(`
    SELECT ${itemColumns} FROM food_items f JOIN categories c ON c.id = f.category_id WHERE f.id = ?
  `).get(id);
  res.json(toFoodItem(updated));
});

app.delete('/api/admin/items/:id', requireAdmin, requireTrustedOrigin, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: 'Invalid menu item.' });
  const result = db.prepare('DELETE FROM food_items WHERE id = ?').run(id);
  if (!result.changes) return res.status(404).json({ error: 'Menu item not found.' });
  res.status(204).end();
});

app.post('/api/admin/categories', requireAdmin, requireTrustedOrigin, (req, res) => {
  const parsed = categorySchema.safeParse(req.body);
  if (!parsed.success) return sendValidationError(res, parsed.error);
  const { name, description, sort_order } = parsed.data;
  const slugBase = name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48);
  const slug = `${slugBase || 'category'}-${randomUUID().slice(0, 8)}`;
  const result = db.prepare(`
    INSERT INTO categories (slug, name, description, sort_order) VALUES (?, ?, ?, ?)
  `).run(slug, name, description, sort_order);
  res.status(201).json({ id: Number(result.lastInsertRowid), slug, name, description, sort_order, item_count: 0 });
});

app.put('/api/admin/categories/:id', requireAdmin, requireTrustedOrigin, (req, res) => {
  const id = Number(req.params.id);
  const parsed = categorySchema.safeParse(req.body);
  if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: 'Invalid category.' });
  if (!parsed.success) return sendValidationError(res, parsed.error);
  const result = db.prepare(`
    UPDATE categories SET name = ?, description = ?, sort_order = ? WHERE id = ?
  `).run(parsed.data.name, parsed.data.description, parsed.data.sort_order, id);
  if (!result.changes) return res.status(404).json({ error: 'Category not found.' });
  res.json(db.prepare(`
    SELECT c.id, c.slug, c.name, c.description, c.sort_order, COUNT(f.id) AS item_count
    FROM categories c LEFT JOIN food_items f ON f.category_id=c.id WHERE c.id=? GROUP BY c.id
  `).get(id));
});

app.delete('/api/admin/categories/:id', requireAdmin, requireTrustedOrigin, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: 'Invalid category.' });
  const count = db.prepare('SELECT COUNT(*) AS count FROM food_items WHERE category_id = ?').get(id).count;
  if (count) return res.status(409).json({ error: 'Move or delete this category’s menu items before removing the category.' });
  const result = db.prepare('DELETE FROM categories WHERE id = ?').run(id);
  if (!result.changes) return res.status(404).json({ error: 'Category not found.' });
  res.status(204).end();
});

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => callback(null, uploadDirectory),
  filename: (_req, file, callback) => {
    const extension = file.mimetype === 'image/png' ? '.png'
      : file.mimetype === 'image/webp' ? '.webp' : '.jpg';
    callback(null, `${randomUUID()}${extension}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, callback) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
      return callback(new Error('Upload a JPG, PNG or WebP image.'));
    }
    return callback(null, true);
  },
});

app.post('/api/admin/upload', requireAdmin, requireTrustedOrigin, (req, res) => {
  upload.single('image')(req, res, (error) => {
    if (error) {
      const message = error.code === 'LIMIT_FILE_SIZE' ? 'Image must be 5 MB or smaller.' : error.message;
      return res.status(400).json({ error: message });
    }
    if (!req.file) return res.status(400).json({ error: 'Choose an image to upload.' });
    const bytes = fs.readFileSync(req.file.path);
    const isPng = bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
    const isJpeg = bytes.length >= 3 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
    const isWebp = bytes.length >= 12 && bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP';
    if (!isPng && !isJpeg && !isWebp) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ error: 'The uploaded file is not a valid JPG, PNG or WebP image.' });
    }
    return res.status(201).json({ image_url: `/uploads/${req.file.filename}` });
  });
});

app.use('/api', (_req, res) => res.status(404).json({ error: 'API endpoint not found.' }));
app.use((error, _req, res, next) => {
  if (res.headersSent) return next(error);
  console.error(error);
  return res.status(500).json({ error: 'Something went wrong. Please try again.' });
});

app.listen(port, () => console.log(`Jaineela API listening on port ${port}`));
