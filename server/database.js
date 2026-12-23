import fs from 'node:fs';
import path from 'node:path';
import initSqlJs from 'sql.js';

const databasePath = path.resolve(process.cwd(), process.env.DATABASE_PATH || './server/data/menu.sqlite');
fs.mkdirSync(path.dirname(databasePath), { recursive: true });

const SQL = await initSqlJs();
const database = fs.existsSync(databasePath)
  ? new SQL.Database(fs.readFileSync(databasePath))
  : new SQL.Database();
database.run('PRAGMA foreign_keys = ON');

function persist() {
  fs.writeFileSync(databasePath, Buffer.from(database.export()));
}

function bind(statement, params) {
  if (params.length === 1 && Array.isArray(params[0])) statement.bind(params[0]);
  else if (params.length === 1 && params[0] && typeof params[0] === 'object') {
    const namedParams = Object.fromEntries(Object.entries(params[0]).map(([key, value]) => [
      /^[$:@]/.test(key) ? key : `@${key}`,
      value,
    ]));
    statement.bind(namedParams);
  }
  else if (params.length) statement.bind(params);
}

export const db = {
  exec(sql) {
    database.exec(sql);
    persist();
  },
  pragma(sql) {
    database.run(`PRAGMA ${sql}`);
  },
  prepare(sql) {
    return {
      run(...params) {
        const statement = database.prepare(sql);
        bind(statement, params);
        statement.step();
        statement.free();
        const row = database.exec('SELECT last_insert_rowid() AS id, changes() AS count')[0]?.values[0];
        if (!transactionActive) persist();
        return { lastInsertRowid: row?.[0] ?? 0, changes: row?.[1] ?? 0 };
      },
      get(...params) {
        const statement = database.prepare(sql);
        bind(statement, params);
        const row = statement.step() ? statement.getAsObject() : undefined;
        statement.free();
        return row;
      },
      all(...params) {
        const statement = database.prepare(sql);
        bind(statement, params);
        const rows = [];
        while (statement.step()) rows.push(statement.getAsObject());
        statement.free();
        return rows;
      },
    };
  },
  transaction(callback) {
    return (...args) => {
      database.run('BEGIN');
      transactionActive = true;
      try {
        const result = callback(...args);
        database.run('COMMIT');
        persist();
        return result;
      } catch (error) {
        database.run('ROLLBACK');
        throw error;
      } finally {
        transactionActive = false;
      }
    };
  },
};

let transactionActive = false;

db.exec(`
  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    sort_order INTEGER NOT NULL DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS food_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    price REAL NOT NULL CHECK (price >= 0),
    image_url TEXT NOT NULL DEFAULT '',
    type TEXT NOT NULL CHECK (type IN ('veg', 'non-veg')),
    category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
    bestseller INTEGER NOT NULL DEFAULT 0,
    chef_special INTEGER NOT NULL DEFAULT 0,
    available INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL
  );
`);

const categorySeed = [
  ['starters', 'Starters', 'A little something to begin.', 1],
  ['punjabi', 'Punjabi', 'Comforting North Indian favourites.', 2],
  ['chinese', 'Chinese', 'Wok-fired classics with a house twist.', 3],
  ['south-indian', 'South Indian', 'Crisp, comforting southern staples.', 4],
  ['maharashtrian', 'Maharashtrian', 'Local roots, proudly on the plate.', 5],
  ['main-course', 'Main Course', 'Slow-cooked curries for the table.', 6],
  ['rice-biryani', 'Rice and Biryani', 'Fragrant rice, layered with care.', 7],
  ['roti-naan', 'Roti and Naan', 'Fresh from our tandoor.', 8],
  ['beverages', 'Beverages', 'A refreshing pause, poured fresh.', 9],
  ['desserts', 'Desserts', 'A sweet finish to a good meal.', 10],
];

const insertCategory = db.prepare(`
  INSERT OR IGNORE INTO categories (slug, name, description, sort_order) VALUES (?, ?, ?, ?)
`);
const seedCategories = db.transaction((rows) => rows.forEach((row) => insertCategory.run(...row)));
seedCategories(categorySeed);

const sampleItems = [
  ['Paneer Tikka', 'Smoky tandoor-grilled paneer with peppers, mint chutney and a squeeze of lime.', 345, 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=720&q=82', 'veg', 'starters', 1, 1],
  ['Dahi Ke Kebab', 'Silky hung-curd kebabs, gently spiced and crisped golden.', 295, 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=720&q=82', 'veg', 'starters', 0, 1],
  ['Murgh Malai Tikka', 'Tender chicken in a delicate cream, cheese and cardamom marinade.', 395, 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=720&q=82', 'non-veg', 'starters', 1, 0],
  ['Dal Makhani', 'Black lentils simmered overnight with butter, tomato and a touch of cream.', 385, 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=720&q=82', 'veg', 'punjabi', 1, 1],
  ['Paneer Lababdar', 'Paneer in a rich tomato-cashew gravy, finished with kasuri methi.', 425, 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=720&q=82', 'veg', 'punjabi', 0, 1],
  ['Butter Chicken', 'Our signature tandoori chicken in a mellow, buttery tomato sauce.', 495, 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=720&q=82', 'non-veg', 'punjabi', 1, 1],
  ['Palak Paneer', 'Fresh spinach, gently spiced and folded around soft paneer with a little cream.', 395, 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=720&q=82', 'veg', 'main-course', 0, 0],
  ['Crispy Chilli Potatoes', 'Golden potato fingers tossed with chilli, garlic and sesame.', 310, 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=720&q=82', 'veg', 'chinese', 0, 0],
  ['Veg Hakka Noodles', 'Wok-tossed noodles with garden vegetables and house-made sauces.', 325, 'https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=720&q=82', 'veg', 'chinese', 0, 0],
  ['Masala Dosa', 'Golden rice-lentil crepe filled with spiced potato, served with chutneys.', 285, 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=720&q=82', 'veg', 'south-indian', 1, 0],
  ['Puran Poli', 'A Maharashtrian classic: soft flatbread filled with sweet chana dal and jaggery.', 220, 'https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&w=720&q=82', 'veg', 'maharashtrian', 0, 1],
  ['Chicken Dum Biryani', 'Aromatic basmati layered with spiced chicken, slow-cooked dum style.', 465, 'https://images.unsplash.com/photo-1563379091339-03246963d96c?auto=format&fit=crop&w=720&q=82', 'non-veg', 'rice-biryani', 1, 1],
  ['Jeera Rice', 'Long-grain basmati tempered with cumin, ghee and fresh coriander.', 225, 'https://images.unsplash.com/photo-1516684732162-798a0062be99?auto=format&fit=crop&w=720&q=82', 'veg', 'rice-biryani', 0, 0],
  ['Butter Naan', 'Soft, tandoor-baked leavened bread brushed with cultured butter.', 85, 'https://images.unsplash.com/photo-1600628422019-6a1a0e2eeb71?auto=format&fit=crop&w=720&q=82', 'veg', 'roti-naan', 0, 0],
  ['Mango Lassi', 'Thick, chilled yoghurt blended with Alphonso mango and a hint of cardamom.', 195, 'https://images.unsplash.com/photo-1553909489-cd47e0ef937f?auto=format&fit=crop&w=720&q=82', 'veg', 'beverages', 1, 0],
  ['Gulab Jamun', 'Warm khoya dumplings soaked in rose-scented syrup. Two pieces.', 185, 'https://images.unsplash.com/photo-1666190092159-9b62540c5b62?auto=format&fit=crop&w=720&q=82', 'veg', 'desserts', 0, 1],
];

const insertItem = db.prepare(`
  INSERT INTO food_items (name, description, price, image_url, type, category_id, bestseller, chef_special)
  SELECT ?, ?, ?, ?, ?, id, ?, ? FROM categories WHERE slug = ?
`);
const seedItems = db.transaction((rows) => {
  if (db.prepare('SELECT COUNT(*) AS count FROM food_items').get().count > 0) return;
  for (const [name, description, price, image, type, category, bestseller, chefSpecial] of rows) {
    insertItem.run(name, description, price, image, type, bestseller, chefSpecial, category);
  }
});
seedItems(sampleItems);
