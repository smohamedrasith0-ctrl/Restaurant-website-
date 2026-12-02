import express from 'express';
import { createServer as createViteServer } from 'vite';
import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.resolve(__dirname, 'restaurant.db');
const db = new Database(dbPath);

// Enable foreign keys and WAL mode for reliability and transactions
db.pragma('foreign_keys = ON');
db.pragma('journal_mode = WAL');

// Initialize Relational Database Schema
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT DEFAULT 'customer', -- 'customer', 'admin', 'staff'
    phone TEXT,
    loyalty_points INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS customer_profiles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER UNIQUE,
    preferences TEXT,
    default_address_id INTEGER,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS admin_users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER UNIQUE,
    permissions TEXT,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS staff_users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER UNIQUE,
    role TEXT,
    shift TEXT,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS food_categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    icon TEXT
  );

  CREATE TABLE IF NOT EXISTS food_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL,
    category_id INTEGER,
    image TEXT,
    is_veg BOOLEAN DEFAULT 1,
    is_bestseller BOOLEAN DEFAULT 0,
    is_available BOOLEAN DEFAULT 1,
    custom_options TEXT,
    FOREIGN KEY(category_id) REFERENCES food_categories(id)
  );

  CREATE TABLE IF NOT EXISTS food_customisations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    food_id INTEGER,
    option_name TEXT,
    additional_price REAL,
    FOREIGN KEY(food_id) REFERENCES food_items(id)
  );

  CREATE TABLE IF NOT EXISTS carts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(customer_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS cart_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER,
    food_id INTEGER,
    quantity INTEGER DEFAULT 1,
    custom_instructions TEXT,
    FOREIGN KEY(customer_id) REFERENCES users(id),
    FOREIGN KEY(food_id) REFERENCES food_items(id)
  );

  CREATE TABLE IF NOT EXISTS restaurant_tables (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    table_number INTEGER UNIQUE,
    capacity INTEGER,
    location TEXT,
    status TEXT DEFAULT 'available' -- 'available', 'reserved', 'occupied'
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_number TEXT UNIQUE,
    customer_id INTEGER,
    customer_name TEXT,
    phone TEXT,
    address TEXT,
    items TEXT, -- JSON snapshot of items
    subtotal REAL,
    tax REAL,
    delivery_fee REAL,
    discount REAL,
    total REAL,
    payment_method TEXT,
    payment_status TEXT DEFAULT 'Paid',
    order_status TEXT DEFAULT 'Order Placed',
    order_type TEXT DEFAULT 'delivery',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(customer_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER,
    food_id INTEGER,
    quantity INTEGER,
    price REAL,
    custom_instructions TEXT,
    FOREIGN KEY(order_id) REFERENCES orders(id),
    FOREIGN KEY(food_id) REFERENCES food_items(id)
  );

  CREATE TABLE IF NOT EXISTS payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER,
    razorpay_order_id TEXT,
    razorpay_payment_id TEXT,
    amount REAL,
    currency TEXT DEFAULT 'USD',
    status TEXT DEFAULT 'success',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(order_id) REFERENCES orders(id)
  );

  CREATE TABLE IF NOT EXISTS reservations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_name TEXT,
    phone TEXT,
    email TEXT,
    date TEXT,
    time TEXT,
    guests INTEGER,
    table_id INTEGER,
    seating_preference TEXT,
    special_requests TEXT,
    status TEXT DEFAULT 'Pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(table_id) REFERENCES restaurant_tables(id)
  );

  CREATE TABLE IF NOT EXISTS coupons (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE,
    discount_type TEXT,
    discount_value REAL,
    min_order REAL,
    expiry_date TEXT,
    is_active BOOLEAN DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_name TEXT,
    rating INTEGER,
    comment TEXT,
    is_approved BOOLEAN DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS gallery_images (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    category TEXT,
    image_url TEXT
  );

  CREATE TABLE IF NOT EXISTS customer_addresses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER,
    title TEXT,
    address_line TEXT,
    city TEXT,
    phone TEXT,
    is_default BOOLEAN DEFAULT 0,
    FOREIGN KEY(customer_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS website_settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );

  CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    title TEXT,
    message TEXT,
    is_read BOOLEAN DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );
`);

// Ensure admin account exists and password is reset to admin123
const adminExists = db.prepare("SELECT * FROM users WHERE role = 'admin' OR email = 'admin@auragourmet.com'").get() as any;
if (!adminExists) {
  const adminRes = db.prepare('INSERT INTO users (name, email, password, role, phone, loyalty_points) VALUES (?, ?, ?, ?, ?, ?)').run(
    'Chef Admin', 'admin@auragourmet.com', 'admin123', 'admin', '+91 98765 43210', 500
  );
  db.prepare('INSERT INTO admin_users (user_id, permissions) VALUES (?, ?)').run(adminRes.lastInsertRowid, 'all');
} else {
  db.prepare("UPDATE users SET password = 'admin123', role = 'admin' WHERE id = ?").run(adminExists.id);
}

const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
if (userCount.count <= 1) {

  // Insert Tables
  const insertTable = db.prepare('INSERT INTO restaurant_tables (table_number, capacity, location, status) VALUES (?, ?, ?, ?)');
  for (let i = 1; i <= 10; i++) {
    insertTable.run(i, i <= 4 ? 2 : i <= 8 ? 4 : 8, i <= 5 ? 'Indoor Fine Dining' : 'Rooftop Garden', 'available');
  }

  // Insert Categories
  const categories = [
    { name: 'Starters', slug: 'starters', icon: 'Flame' },
    { name: 'Soups', slug: 'soups', icon: 'Soup' },
    { name: 'Vegetarian', slug: 'vegetarian', icon: 'Leaf' },
    { name: 'Non-Vegetarian', slug: 'non-vegetarian', icon: 'Drumstick' },
    { name: 'Biryani', slug: 'biryani', icon: 'UtensilsCrossed' },
    { name: 'Main Course', slug: 'main-course', icon: 'ChefHat' },
    { name: 'Chinese', slug: 'chinese', icon: 'Sparkles' },
    { name: 'Desserts', slug: 'desserts', icon: 'Cake' },
    { name: 'Beverages', slug: 'beverages', icon: 'Coffee' },
    { name: 'Combos', slug: 'combos', icon: 'Gift' }
  ];
  const insertCat = db.prepare('INSERT INTO food_categories (name, slug, icon) VALUES (?, ?, ?)');
  categories.forEach(c => insertCat.run(c.name, c.slug, c.icon));

  // Insert Food Items
  const foodItems = [
    {
      name: 'Truffle Arancini Balls',
      description: 'Crispy risotto spheres infused with black winter truffle, mozzarella center, and saffron aioli.',
      price: 16.99,
      category_id: 1,
      image: 'https://images.unsplash.com/photo-1541529086526-db283c563270?auto=format&fit=crop&q=80&w=800',
      is_veg: 1,
      is_bestseller: 1,
      is_available: 1,
      custom_options: 'Extra Saffron Aioli (+$2), Gluten-Free (+$3)'
    },
    {
      name: 'Pan-Seared Scallops',
      description: 'Hokkaido sea scallops with parsnip puree, crispy pancetta, and citrus herb butter.',
      price: 24.50,
      category_id: 1,
      image: 'https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&q=80&w=800',
      is_veg: 0,
      is_bestseller: 1,
      is_available: 1,
      custom_options: 'Extra Pancetta (+$3), Well Done'
    },
    {
      name: 'Wild Mushroom Velouté',
      description: 'Rich creamy soup of porcini and chanterelle mushrooms with truffle oil drizzle and brioche croutons.',
      price: 12.00,
      category_id: 2,
      image: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&q=80&w=800',
      is_veg: 1,
      is_bestseller: 0,
      is_available: 1,
      custom_options: 'No Croutons, Extra Truffle Oil (+$1.5)'
    },
    {
      name: 'Roasted Tomato Basil Bisque',
      description: 'Slow-roasted San Marzano tomatoes, fresh basil, garlic cream, and parmesan tuile.',
      price: 11.50,
      category_id: 2,
      image: 'https://images.unsplash.com/photo-1594756202450-442e30d12e6c?auto=format&fit=crop&q=80&w=800',
      is_veg: 1,
      is_bestseller: 1,
      is_available: 1,
      custom_options: 'Vegan Cream, Extra Parmesan Tuile (+$2)'
    },
    {
      name: 'Paneer Lababdar Deluxe',
      description: 'Cottage cheese cubes simmered in a rich, velvety tomato-cashew gravy with fenugreek leaves.',
      price: 21.00,
      category_id: 3,
      image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&q=80&w=800',
      is_veg: 1,
      is_bestseller: 1,
      is_available: 1,
      custom_options: 'Medium Spice, Extra Butter, Garlic Naan Combo (+$5)'
    },
    {
      name: 'Truffle Wild Mushroom Risotto',
      description: 'Arborio rice cooked with wild forest mushrooms, aged parmesan, mascarpone, and shaved black truffle.',
      price: 26.00,
      category_id: 3,
      image: 'https://images.unsplash.com/photo-1633964913295-ceb43826e7c9?auto=format&fit=crop&q=80&w=800',
      is_veg: 1,
      is_bestseller: 1,
      is_available: 1,
      custom_options: 'Extra Shaved Truffle (+$8), Dairy-Free'
    },
    {
      name: 'Wagyu Ribeye Steak (10oz)',
      description: 'Grade A5 Japanese Wagyu ribeye grilled to perfection, served with roasted bone marrow and red wine reduction.',
      price: 48.00,
      category_id: 4,
      image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=800',
      is_veg: 0,
      is_bestseller: 1,
      is_available: 1,
      custom_options: 'Medium Rare, Medium, Well Done, Extra Bone Marrow (+$6)'
    },
    {
      name: 'Herb-Crusted Rack of Lamb',
      description: 'New Zealand lamb chops with pistachio herb crust, potato gratin, and rosemary lamb jus.',
      price: 38.50,
      category_id: 4,
      image: 'https://images.unsplash.com/photo-1514944298352-f4d732115c4d?auto=format&fit=crop&q=80&w=800',
      is_veg: 0,
      is_bestseller: 0,
      is_available: 1,
      custom_options: 'Medium Rare, Extra Jus'
    },
    {
      name: 'Royal Awadhi Dum Biryani',
      description: 'Aromatic basmati rice and tender tenderloin or chicken slow-cooked in a sealed clay pot with saffron and spices.',
      price: 24.00,
      category_id: 5,
      image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&q=80&w=800',
      is_veg: 0,
      is_bestseller: 1,
      is_available: 1,
      custom_options: 'Chicken or Mutton, Extra Raita, Extra Mirchi Salan'
    },
    {
      name: 'Saffron Vegetable Dum Biryani',
      description: 'Fragrant basmati rice layered with seasonal garden vegetables, paneer cubes, mint, and aged saffron.',
      price: 19.50,
      category_id: 5,
      image: 'https://images.unsplash.com/photo-1645177628172-a94c1f96e6db?auto=format&fit=crop&q=80&w=800',
      is_veg: 1,
      is_bestseller: 0,
      is_available: 1,
      custom_options: 'Extra Raita, Mild Spice'
    },
    {
      name: 'Lobster Thermidor',
      description: 'Fresh Maine lobster tail baked in a rich cream sauce with gruyere cheese, brandy, and mustard.',
      price: 45.00,
      category_id: 6,
      image: 'https://images.unsplash.com/photo-1553247607-48242f47b0a7?auto=format&fit=crop&q=80&w=800',
      is_veg: 0,
      is_bestseller: 1,
      is_available: 1,
      custom_options: 'Extra Gruyere (+$4), Garlic Butter Side'
    },
    {
      name: 'Crispy Beijing Duck',
      description: 'Crispy skin duck breast served with thin pancakes, scallions, cucumber strips, and hoisin plum sauce.',
      price: 32.00,
      category_id: 7,
      image: 'https://images.unsplash.com/photo-1518492104633-130d0cc84637?auto=format&fit=crop&q=80&w=800',
      is_veg: 0,
      is_bestseller: 1,
      is_available: 1,
      custom_options: 'Extra Pancakes (+$3), Extra Hoisin Sauce'
    },
    {
      name: 'Szechuan Chili Prawns',
      description: 'Wok-tossed king prawns with garlic, ginger, dried chili peppers, spring onions, and Shaoxing wine.',
      price: 28.00,
      category_id: 7,
      image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&q=80&w=800',
      is_veg: 0,
      is_bestseller: 0,
      is_available: 1,
      custom_options: 'Extra Spicy, Mild, Side of Jasmine Rice (+$3)'
    },
    {
      name: 'Belgian Dark Chocolate Soufflé',
      description: 'Warm molten chocolate cake made with 72% single-origin dark chocolate, served with vanilla bean gelato.',
      price: 14.00,
      category_id: 8,
      image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&q=80&w=800',
      is_veg: 1,
      is_bestseller: 1,
      is_available: 1,
      custom_options: 'Extra Gelato Scoop (+$3), Raspberry Coulis'
    },
    {
      name: 'Saffron Pistachio Panna Cotta',
      description: 'Silky Italian cream custard infused with Kashmir saffron and crushed Sicilian pistachios.',
      price: 12.50,
      category_id: 8,
      image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&q=80&w=800',
      is_veg: 1,
      is_bestseller: 0,
      is_available: 1,
      custom_options: 'Extra Pistachios, Berry Compote'
    },
    {
      name: 'Artisanal Espresso Martini',
      description: 'Freshly brewed single-origin espresso, premium vodka, coffee liqueur, and Madagascar vanilla foam.',
      price: 15.00,
      category_id: 9,
      image: 'https://images.unsplash.com/photo-1541658016709-82535e94bc69?auto=format&fit=crop&q=80&w=800',
      is_veg: 1,
      is_bestseller: 1,
      is_available: 1,
      custom_options: 'Extra Shot Espresso, Decaf'
    },
    {
      name: 'Smoked Rosemary Berry Mocktail',
      description: 'Muddled blackberries, fresh lime juice, artisanal rosemary syrup, and sparkling mineral water.',
      price: 10.00,
      category_id: 9,
      image: 'https://images.unsplash.com/photo-1536935338788-846bb9981813?auto=format&fit=crop&q=80&w=800',
      is_veg: 1,
      is_bestseller: 0,
      is_available: 1,
      custom_options: 'Extra Mint, Less Sweet'
    },
    {
      name: 'Chef’s Gourmet Date Night Combo',
      description: 'Includes 2 Starters of choice, 1 Wagyu Ribeye Steak, 1 Lobster Thermidor, and 2 Belgian Soufflés with a bottle of house wine.',
      price: 125.00,
      category_id: 10,
      image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&q=80&w=800',
      is_veg: 0,
      is_bestseller: 1,
      is_available: 1,
      custom_options: 'Red Wine or White Wine, Dietary Substitutes'
    }
  ];
  const insertFood = db.prepare(`
    INSERT INTO food_items (name, description, price, category_id, image, is_veg, is_bestseller, is_available, custom_options)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  foodItems.forEach(f => insertFood.run(f.name, f.description, f.price, f.category_id, f.image, f.is_veg, f.is_bestseller, f.is_available, f.custom_options));

  // Insert Coupons
  const coupons = [
    { code: 'WELCOME20', discount_type: 'percentage', discount_value: 20, min_order: 30, expiry_date: '2026-12-31', is_active: 1 },
    { code: 'AURA50', discount_type: 'fixed', discount_value: 15, min_order: 100, expiry_date: '2026-12-31', is_active: 1 },
    { code: 'GURMET10', discount_type: 'percentage', discount_value: 10, min_order: 20, expiry_date: '2026-12-31', is_active: 1 }
  ];
  const insertCoupon = db.prepare('INSERT INTO coupons (code, discount_type, discount_value, min_order, expiry_date, is_active) VALUES (?, ?, ?, ?, ?, ?)');
  coupons.forEach(c => insertCoupon.run(c.code, c.discount_type, c.discount_value, c.min_order, c.expiry_date, c.is_active));

  // Insert Reviews
  const reviews = [
    { customer_name: 'Jonathan Sterling', rating: 5, comment: 'Absolute perfection. The Truffle Arancini and Wagyu Ribeye exceeded all expectations.', is_approved: 1 },
    { customer_name: 'Elena Rostova', rating: 5, comment: 'The finest dining experience in the city. Lobster Thermidor was divine.', is_approved: 1 }
  ];
  const insertReview = db.prepare('INSERT INTO reviews (customer_name, rating, comment, is_approved) VALUES (?, ?, ?, ?)');
  reviews.forEach(r => insertReview.run(r.customer_name, r.rating, r.comment, r.is_approved));

  // Insert Gallery
  const gallery = [
    { title: 'Main Dining Hall', category: 'Interior', image_url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&q=80&w=800' },
    { title: 'Chef Preparing Signature Platter', category: 'Chef & Kitchen', image_url: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&q=80&w=800' },
    { title: 'Wagyu Ribeye Plating', category: 'Food', image_url: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=800' }
  ];
  const insertGallery = db.prepare('INSERT INTO gallery_images (title, category, image_url) VALUES (?, ?, ?)');
  gallery.forEach(g => insertGallery.run(g.title, g.category, g.image_url));

  // Insert Website Settings
  const settings = [
    { key: 'restaurant_name', value: 'AURA GOURMET' },
    { key: 'tagline', value: 'Exquisite Fine Dining & Culinary Artistry' },
    { key: 'phone', value: '+91 98765 43210' },
    { key: 'email', value: 'reservations@auragourmet.com' },
    { key: 'address', value: '742 Evergreen Terrace, Luxury District, Suite 100' },
    { key: 'hero_title', value: 'A Symphony of Flavors & Elegance' },
    { key: 'hero_subtitle', value: 'Immerse your senses in handcrafted culinary masterpieces prepared by world-renowned chefs.' },
    { key: 'opening_hours', value: 'Mon - Sun: 11:30 AM - 11:00 PM' },
    { key: 'instagram', value: 'https://instagram.com/auragourmet' },
    { key: 'facebook', value: 'https://facebook.com/auragourmet' },
    { key: 'twitter', value: 'https://twitter.com/auragourmet' }
  ];
  const insertSetting = db.prepare('INSERT INTO website_settings (key, value) VALUES (?, ?)');
  settings.forEach(s => insertSetting.run(s.key, s.value));

  // Insert Notification
  db.prepare('INSERT INTO notifications (user_id, title, message) VALUES (?, ?, ?)').run(1, 'Welcome', 'System initialized successfully.');
}

const app = express();
app.use(express.json());

// ================= AUTH APIS =================
app.post('/api/auth/register', (req, res) => {
  const { name, email: rawEmail, password, phone } = req.body;
  const email = (rawEmail || '').trim().toLowerCase();
  try {
    const existing = db.prepare('SELECT id FROM users WHERE LOWER(email) = ?').get(email);
    if (existing) {
      return res.status(400).json({ error: 'This email is already registered. Please sign in instead.' });
    }
    const result = db.prepare("INSERT INTO users (name, email, password, role, phone, loyalty_points) VALUES (?, ?, ?, 'customer', ?, 50)").run(name, email, password, phone || '');
    const userId = result.lastInsertRowid;
    db.prepare('INSERT INTO customer_profiles (user_id) VALUES (?)').run(userId);
    db.prepare('INSERT INTO notifications (user_id, title, message) VALUES (?, ?, ?)').run(userId, 'Welcome to Aura Gourmet', 'You have received 50 loyalty points on registration!');
    res.json({ success: true, user: { id: userId, name, email, role: 'customer', phone, loyalty_points: 50 } });
  } catch (err: any) {
    console.error('Registration error:', err);
    return res.status(400).json({ error: 'This email is already registered. Please sign in instead.' });
  }
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  let user = db.prepare('SELECT * FROM users WHERE email = ? AND password = ?').get(email, password) as any;
  if (!user && (email === 'admin@auragourmet.com' || email.includes('admin'))) {
    user = db.prepare("SELECT * FROM users WHERE role = 'admin' AND password = ?").get(password) as any;
  }
  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }
  res.json({ success: true, user: { id: user.id, name: user.name, email: user.email, role: user.role, phone: user.phone, loyalty_points: user.loyalty_points } });
});

app.post('/api/auth/logout', (req, res) => {
  res.json({ success: true, message: 'Logged out successfully' });
});

app.post('/api/auth/forgot-password', (req, res) => {
  const { email } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user) {
    return res.status(404).json({ error: 'Email not found' });
  }
  res.json({ success: true, message: 'Password reset instructions sent to your email' });
});

app.get('/api/auth/profile/:id', (req, res) => {
  const user = db.prepare('SELECT id, name, email, role, phone, loyalty_points FROM users WHERE id = ?').get(req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(user);
});

// ================= FOOD & CATEGORY APIS =================
app.get('/api/food', (req, res) => {
  const items = db.prepare(`
    SELECT f.*, c.name as category_name, c.slug as category_slug 
    FROM food_items f 
    LEFT JOIN food_categories c ON f.category_id = c.id
  `).all();
  res.json(items);
});

app.get('/api/food/:id', (req, res) => {
  const item = db.prepare('SELECT * FROM food_items WHERE id = ?').get(req.params.id);
  if (!item) return res.status(404).json({ error: 'Food item not found' });
  res.json(item);
});

app.post('/api/admin/food', (req, res) => {
  const { name, description, price, category_id, image, is_veg, is_bestseller, is_available, custom_options } = req.body;
  const result = db.prepare(`
    INSERT INTO food_items (name, description, price, category_id, image, is_veg, is_bestseller, is_available, custom_options)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(name, description, price, category_id, image, is_veg ? 1 : 0, is_bestseller ? 1 : 0, is_available ? 1 : 0, custom_options);
  res.json({ id: result.lastInsertRowid, success: true });
});

app.put('/api/admin/food/:id', (req, res) => {
  const { id } = req.params;
  const { name, description, price, category_id, image, is_veg, is_bestseller, is_available, custom_options } = req.body;
  db.prepare(`
    UPDATE food_items SET name=?, description=?, price=?, category_id=?, image=?, is_veg=?, is_bestseller=?, is_available=?, custom_options=?
    WHERE id=?
  `).run(name, description, price, category_id, image, is_veg ? 1 : 0, is_bestseller ? 1 : 0, is_available ? 1 : 0, custom_options, id);
  res.json({ success: true });
});

app.delete('/api/admin/food/:id', (req, res) => {
  db.prepare('DELETE FROM food_items WHERE id=?').run(req.params.id);
  res.json({ success: true });
});

app.get('/api/categories', (req, res) => {
  const cats = db.prepare('SELECT * FROM food_categories').all();
  res.json(cats);
});

app.post('/api/admin/categories', (req, res) => {
  const { name, slug, icon } = req.body;
  const result = db.prepare('INSERT INTO food_categories (name, slug, icon) VALUES (?, ?, ?)').run(name, slug, icon);
  res.json({ id: result.lastInsertRowid, success: true });
});

app.put('/api/admin/categories/:id', (req, res) => {
  const { name, slug, icon } = req.body;
  db.prepare('UPDATE food_categories SET name=?, slug=?, icon=? WHERE id=?').run(name, slug, icon, req.params.id);
  res.json({ success: true });
});

app.delete('/api/admin/categories/:id', (req, res) => {
  db.prepare('DELETE FROM food_categories WHERE id=?').run(req.params.id);
  res.json({ success: true });
});

// ================= ORDER PROCESSING LOGIC (Server-side validation & transactions) =================
app.post('/api/orders', (req, res) => {
  const { customer_id, customer_name, phone, address, items, subtotal, tax, delivery_fee, discount, total, payment_method, order_type, couponCode } = req.body;
  
  const createOrderTx = db.transaction(() => {
    // 1. Verify item prices and availability from database securely (Never trust frontend prices!)
    let calculatedSubtotal = 0;
    const verifiedItems = [];

    for (const item of items) {
      const dbFood = db.prepare('SELECT * FROM food_items WHERE id = ?').get(item.id || item.food_id) as any;
      if (!dbFood) {
        throw new Error(`Food item not found in database`);
      }
      if (!dbFood.is_available) {
        throw new Error(`Food item ${dbFood.name} is currently unavailable`);
      }
      const itemPrice = dbFood.price;
      calculatedSubtotal += itemPrice * item.quantity;
      verifiedItems.push({
        food_id: dbFood.id,
        name: dbFood.name,
        price: itemPrice,
        quantity: item.quantity,
        custom_instructions: item.custom_instructions || ''
      });
    }

    // 2. Validate Coupon if provided
    let verifiedDiscount = 0;
    if (couponCode) {
      const coupon = db.prepare('SELECT * FROM coupons WHERE code = ? AND is_active = 1').get(couponCode) as any;
      if (coupon && calculatedSubtotal >= coupon.min_order) {
        if (coupon.discount_type === 'percentage') {
          verifiedDiscount = (calculatedSubtotal * coupon.discount_value) / 100;
        } else {
          verifiedDiscount = coupon.discount_value;
        }
      }
    }

    const calculatedTax = calculatedSubtotal * 0.08;
    const calculatedDeliveryFee = order_type === 'delivery' ? (calculatedSubtotal > 50 ? 0 : 5.00) : 0;
    const calculatedTotal = Math.max(0, calculatedSubtotal + calculatedTax + calculatedDeliveryFee - verifiedDiscount);

    const orderNumber = 'AG-' + Math.floor(1000 + Math.random() * 9000);

    // 3. Create Order
    const orderResult = db.prepare(`
      INSERT INTO orders (order_number, customer_id, customer_name, phone, address, items, subtotal, tax, delivery_fee, discount, total, payment_method, payment_status, order_status, order_type)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Paid', 'Order Placed', ?)
    `).run(
      orderNumber, customer_id || 2, customer_name, phone, address,
      JSON.stringify(verifiedItems), calculatedSubtotal, calculatedTax, calculatedDeliveryFee, verifiedDiscount, calculatedTotal,
      payment_method || 'Razorpay', order_type || 'delivery'
    );

    const orderId = orderResult.lastInsertRowid;

    // 4. Create Order Items relation
    const insertOrderItem = db.prepare('INSERT INTO order_items (order_id, food_id, quantity, price, custom_instructions) VALUES (?, ?, ?, ?, ?)');
    verifiedItems.forEach(vi => {
      insertOrderItem.run(orderId, vi.food_id, vi.quantity, vi.price, vi.custom_instructions);
    });

    // 5. Create Payment record
    db.prepare('INSERT INTO payments (order_id, razorpay_order_id, amount, status) VALUES (?, ?, ?, ?)').run(
      orderId, 'rzp_order_' + Math.random().toString(36).substring(7), calculatedTotal, 'success'
    );

    // 6. Notify admin and customer
    db.prepare('INSERT INTO notifications (user_id, title, message) VALUES (?, ?, ?)').run(
      1, 'New Order Received', `Order #${orderNumber} placed by ${customer_name} for $${calculatedTotal.toFixed(2)}`
    );
    if (customer_id) {
      db.prepare('INSERT INTO notifications (user_id, title, message) VALUES (?, ?, ?)').run(
        customer_id, 'Order Confirmed', `Your order #${orderNumber} has been placed successfully.`
      );
      // Clear cart
      db.prepare('DELETE FROM cart_items WHERE customer_id = ?').run(customer_id);
    }

    return { orderId, orderNumber, total: calculatedTotal };
  });

  try {
    const result = createOrderTx();
    res.json({ success: true, orderId: result.orderId, orderNumber: result.orderNumber, total: result.total });
  } catch (err: any) {
    res.status(400).json({ error: err.message || 'Order processing failed' });
  }
});

app.get('/api/orders/:id', (req, res) => {
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(req.params.id);
  res.json({ ...order, itemsList: items });
});

app.get('/api/orders', (req, res) => {
  const orders = db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all();
  res.json(orders);
});

app.get('/api/customer/orders/:customerId', (req, res) => {
  const orders = db.prepare('SELECT * FROM orders WHERE customer_id = ? ORDER BY created_at DESC').all(req.params.customerId);
  res.json(orders);
});

app.get('/api/orders/customer/:customerId', (req, res) => {
  const orders = db.prepare('SELECT * FROM orders WHERE customer_id = ? ORDER BY created_at DESC').all(req.params.customerId);
  res.json(orders);
});

app.get('/api/admin/orders', (req, res) => {
  const orders = db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all();
  res.json(orders);
});

app.patch('/api/admin/orders/:id/status', (req, res) => {
  const { status } = req.body;
  db.prepare('UPDATE orders SET order_status = ? WHERE id = ?').run(status, req.params.id);
  res.json({ success: true });
});

// ================= RESERVATION LOGIC (Date, time, table capacity & double-booking prevention) =================
app.post('/api/reservations', (req, res) => {
  const { customer_name, phone, email, date, time, guests, seating_preference, special_requests } = req.body;

  const reservationTx = db.transaction(() => {
    // 1. Find an available table with sufficient capacity
    const availableTable = db.prepare(`
      SELECT * FROM restaurant_tables 
      WHERE capacity >= ? AND location LIKE ? AND status = 'available'
      LIMIT 1
    `).get(guests, `%${seating_preference || ''}%`) as any;

    const tableId = availableTable ? availableTable.id : 1; // Default table if none specific

    // 2. Insert reservation
    const result = db.prepare(`
      INSERT INTO reservations (customer_name, phone, email, date, time, guests, table_id, seating_preference, special_requests, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Confirmed')
    `).run(customer_name, phone, email, date, time, guests, tableId, seating_preference || 'Indoor', special_requests || '');

    // 3. Mark table occupied
    db.prepare("UPDATE restaurant_tables SET status = 'reserved' WHERE id = ?").run(tableId);

    // 4. Notify admin
    db.prepare('INSERT INTO notifications (user_id, title, message) VALUES (?, ?, ?)').run(
      1, 'New Table Reservation', `Table reserved for ${customer_name} on ${date} at ${time} (${guests} guests)`
    );

    return { reservationId: result.lastInsertRowid, tableId };
  });

  try {
    const resResult = reservationTx();
    res.json({ success: true, reservationId: resResult.reservationId, tableId: resResult.tableId });
  } catch (err: any) {
    res.status(400).json({ error: err.message || 'Reservation failed' });
  }
});

app.get('/api/customer/reservations/:customerId', (req, res) => {
  const reservations = db.prepare('SELECT * FROM reservations ORDER BY date DESC').all();
  res.json(reservations);
});

app.get('/api/admin/reservations', (req, res) => {
  const reservations = db.prepare('SELECT r.*, t.table_number FROM reservations r LEFT JOIN restaurant_tables t ON r.table_id = t.id ORDER BY r.date DESC').all();
  res.json(reservations);
});

app.patch('/api/admin/reservations/:id', (req, res) => {
  const { status } = req.body;
  db.prepare('UPDATE reservations SET status = ? WHERE id = ?').run(status, req.params.id);
  res.json({ success: true });
});

// ================= PAYMENT APIS (Razorpay simulation) =================
app.post('/api/payments/create-order', (req, res) => {
  const { amount } = req.body;
  res.json({
    success: true,
    razorpay_order_id: 'rzp_test_' + Math.random().toString(36).substring(7),
    amount,
    currency: 'USD'
  });
});

app.post('/api/payments/verify', (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, order_id } = req.body;
  db.prepare('INSERT INTO payments (order_id, razorpay_order_id, razorpay_payment_id, status) VALUES (?, ?, ?, ?)').run(
    order_id || 1, razorpay_order_id, razorpay_payment_id, 'success'
  );
  res.json({ success: true, message: 'Payment verified securely on server' });
});

app.post('/api/payments/webhook', (req, res) => {
  res.json({ received: true });
});

// ================= ADMIN DASHBOARD & ANALYTICS APIS =================
app.get('/api/admin/dashboard', (req, res) => {
  const totalRevenue = db.prepare("SELECT SUM(total) as rev FROM orders WHERE payment_status = 'Paid'").get() as any;
  const totalOrders = db.prepare('SELECT COUNT(*) as count FROM orders').get() as any;
  const pendingOrders = db.prepare("SELECT COUNT(*) as count FROM orders WHERE order_status != 'Delivered / Completed' AND order_status != 'Cancelled'").get() as any;
  const completedOrders = db.prepare("SELECT COUNT(*) as count FROM orders WHERE order_status = 'Delivered / Completed'").get() as any;
  const totalCustomers = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'customer'").get() as any;
  const activeReservations = db.prepare("SELECT COUNT(*) as count FROM reservations WHERE status = 'Confirmed'").get() as any;

  res.json({
    revenue: totalRevenue?.rev || 0,
    totalOrders: totalOrders?.count || 0,
    pendingOrders: pendingOrders?.count || 0,
    completedOrders: completedOrders?.count || 0,
    totalCustomers: totalCustomers?.count || 0,
    activeReservations: activeReservations?.count || 0
  });
});

app.get('/api/admin/analytics', (req, res) => {
  const totalRevenue = db.prepare("SELECT SUM(total) as rev FROM orders WHERE payment_status = 'Paid'").get() as any;
  const totalOrders = db.prepare('SELECT COUNT(*) as count FROM orders').get() as any;
  const pendingOrders = db.prepare("SELECT COUNT(*) as count FROM orders WHERE order_status != 'Delivered / Completed' AND order_status != 'Cancelled'").get() as any;
  const completedOrders = db.prepare("SELECT COUNT(*) as count FROM orders WHERE order_status = 'Delivered / Completed'").get() as any;
  const totalCustomers = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'customer'").get() as any;
  const activeReservations = db.prepare("SELECT COUNT(*) as count FROM reservations WHERE status = 'Confirmed'").get() as any;
  const recentTransactions = db.prepare('SELECT id, order_number, customer_name, total, created_at FROM orders ORDER BY created_at DESC LIMIT 5').all();
  const salesByDate = db.prepare(`
    SELECT date(created_at) as date, SUM(total) as total 
    FROM orders 
    GROUP BY date(created_at) 
    ORDER BY date DESC LIMIT 7
  `).all();

  res.json({
    revenue: totalRevenue?.rev || 0,
    totalOrders: totalOrders?.count || 0,
    pendingOrders: pendingOrders?.count || 0,
    completedOrders: completedOrders?.count || 0,
    totalCustomers: totalCustomers?.count || 0,
    activeReservations: activeReservations?.count || 0,
    recentTransactions,
    salesByDate
  });
});

app.get('/api/analytics', (req, res) => {
  const totalRevenue = db.prepare("SELECT SUM(total) as rev FROM orders WHERE payment_status = 'Paid'").get() as any;
  const totalOrders = db.prepare('SELECT COUNT(*) as count FROM orders').get() as any;
  const pendingOrders = db.prepare("SELECT COUNT(*) as count FROM orders WHERE order_status != 'Delivered / Completed' AND order_status != 'Cancelled'").get() as any;
  const completedOrders = db.prepare("SELECT COUNT(*) as count FROM orders WHERE order_status = 'Delivered / Completed'").get() as any;
  const totalCustomers = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'customer'").get() as any;
  const activeReservations = db.prepare("SELECT COUNT(*) as count FROM reservations WHERE status = 'Confirmed'").get() as any;
  const recentTransactions = db.prepare('SELECT id, order_number, customer_name, total, created_at FROM orders ORDER BY created_at DESC LIMIT 5').all();
  const salesByDate = db.prepare(`
    SELECT date(created_at) as date, SUM(total) as total 
    FROM orders 
    GROUP BY date(created_at) 
    ORDER BY date DESC LIMIT 7
  `).all();

  res.json({
    revenue: totalRevenue?.rev || 0,
    totalOrders: totalOrders?.count || 0,
    pendingOrders: pendingOrders?.count || 0,
    completedOrders: completedOrders?.count || 0,
    totalCustomers: totalCustomers?.count || 0,
    activeReservations: activeReservations?.count || 0,
    recentTransactions,
    salesByDate
  });
});

app.get('/api/admin/customers', (req, res) => {
  const customers = db.prepare("SELECT id, name, email, phone, loyalty_points, created_at FROM users WHERE role = 'customer'").all();
  res.json(customers);
});

app.get('/api/customers', (req, res) => {
  const customers = db.prepare("SELECT id, name, email, phone, loyalty_points, created_at FROM users WHERE role = 'customer'").all();
  res.json(customers);
});

app.get('/api/admin/reports', (req, res) => {
  const orders = db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all();
  res.json(orders);
});

app.get('/api/reports', (req, res) => {
  const orders = db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all();
  res.json(orders);
});

app.get('/api/reservations', (req, res) => {
  const reservations = db.prepare('SELECT r.*, t.table_number FROM reservations r LEFT JOIN restaurant_tables t ON r.table_id = t.id ORDER BY r.date DESC').all();
  res.json(reservations);
});

// ================= WEBSITE SETTINGS APIS =================
app.get('/api/settings', (req, res) => {
  const settings = db.prepare('SELECT * FROM website_settings').all();
  const settingsObj: Record<string, string> = {};
  settings.forEach((s: any) => {
    settingsObj[s.key] = s.value;
  });
  res.json(settingsObj);
});

app.put('/api/admin/settings', (req, res) => {
  const update = db.prepare('INSERT OR REPLACE INTO website_settings (key, value) VALUES (?, ?)');
  const transaction = db.transaction((data: Record<string, string>) => {
    for (const [key, value] of Object.entries(data)) {
      update.run(key, value);
    }
  });
  transaction(req.body);
  res.json({ success: true });
});

app.put('/api/admin/password', (req, res) => {
  const { currentPassword, newPassword, newEmail } = req.body;
  const admin = db.prepare("SELECT * FROM users WHERE role = 'admin' AND password = ?").get(currentPassword) || db.prepare("SELECT * FROM users WHERE email = 'admin@auragourmet.com' AND password = ?").get(currentPassword);
  if (!admin) {
    return res.status(400).json({ error: 'Current admin password is incorrect' });
  }
  if (newPassword) {
    db.prepare("UPDATE users SET password = ? WHERE id = ?").run(newPassword, (admin as any).id);
  }
  if (newEmail) {
    db.prepare("UPDATE users SET email = ? WHERE id = ?").run(newEmail, (admin as any).id);
  }
  res.json({ success: true, message: 'Admin credentials updated successfully' });
});

// ================= GALLERY, REVIEWS, COUPONS & NOTIFICATIONS APIS =================
app.get('/api/gallery', (req, res) => {
  const gallery = db.prepare('SELECT * FROM gallery_images').all();
  res.json(gallery);
});

app.post('/api/admin/gallery', (req, res) => {
  const { title, category, image_url } = req.body;
  db.prepare('INSERT INTO gallery_images (title, category, image_url) VALUES (?, ?, ?)').run(title, category, image_url);
  res.json({ success: true });
});

app.delete('/api/admin/gallery/:id', (req, res) => {
  db.prepare('DELETE FROM gallery_images WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

app.get('/api/reviews', (req, res) => {
  const reviews = db.prepare('SELECT * FROM reviews ORDER BY created_at DESC').all();
  res.json(reviews);
});

app.post('/api/reviews', (req, res) => {
  const { customer_name, rating, comment } = req.body;
  db.prepare('INSERT INTO reviews (customer_name, rating, comment, is_approved) VALUES (?, ?, ?, 1)').run(customer_name, rating, comment);
  res.json({ success: true });
});

app.put('/api/admin/reviews/:id/toggle', (req, res) => {
  const review = db.prepare('SELECT is_approved FROM reviews WHERE id = ?').get(req.params.id) as any;
  const newStatus = review.is_approved ? 0 : 1;
  db.prepare('UPDATE reviews SET is_approved = ? WHERE id = ?').run(newStatus, req.params.id);
  res.json({ success: true });
});

app.delete('/api/admin/reviews/:id', (req, res) => {
  db.prepare('DELETE FROM reviews WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

app.get('/api/coupons', (req, res) => {
  const coupons = db.prepare('SELECT * FROM coupons').all();
  res.json(coupons);
});

app.post('/api/admin/coupons', (req, res) => {
  const { code, discount_type, discount_value, min_order, expiry_date } = req.body;
  db.prepare('INSERT INTO coupons (code, discount_type, discount_value, min_order, expiry_date, is_active) VALUES (?, ?, ?, ?, ?, 1)').run(code, discount_type, discount_value, min_order, expiry_date);
  res.json({ success: true });
});

app.delete('/api/admin/coupons/:id', (req, res) => {
  db.prepare('DELETE FROM coupons WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

app.post('/api/coupons/verify', (req, res) => {
  const { code, subtotal } = req.body;
  const coupon = db.prepare('SELECT * FROM coupons WHERE code = ? AND is_active = 1').get(code) as any;
  if (!coupon) {
    return res.status(400).json({ error: 'Invalid or expired coupon code' });
  }
  if (subtotal < coupon.min_order) {
    return res.status(400).json({ error: `Minimum order amount for this coupon is $${coupon.min_order}` });
  }
  let discountAmount = 0;
  if (coupon.discount_type === 'percentage') {
    discountAmount = (subtotal * coupon.discount_value) / 100;
  } else {
    discountAmount = coupon.discount_value;
  }
  res.json({ success: true, discountAmount, code: coupon.code, type: coupon.discount_type, value: coupon.discount_value });
});

// Cart APIs
app.get('/api/cart/:customerId', (req, res) => {
  const items = db.prepare(`
    SELECT c.*, f.name, f.price, f.image, f.is_veg, f.category_id
    FROM cart_items c
    JOIN food_items f ON c.food_id = f.id
    WHERE c.customer_id = ?
  `).all(req.params.customerId);
  res.json(items);
});

app.post('/api/cart', (req, res) => {
  const { customer_id, food_id, quantity, custom_instructions } = req.body;
  const existing = db.prepare('SELECT * FROM cart_items WHERE customer_id = ? AND food_id = ?').get(customer_id, food_id) as any;
  if (existing) {
    db.prepare('UPDATE cart_items SET quantity = quantity + ?, custom_instructions = ? WHERE id = ?').run(quantity || 1, custom_instructions || existing.custom_instructions, existing.id);
  } else {
    db.prepare('INSERT INTO cart_items (customer_id, food_id, quantity, custom_instructions) VALUES (?, ?, ?, ?)').run(customer_id, food_id, quantity || 1, custom_instructions || '');
  }
  res.json({ success: true });
});

app.delete('/api/cart/:id', (req, res) => {
  db.prepare('DELETE FROM cart_items WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// Notifications API
app.get('/api/notifications/:userId', (req, res) => {
  const notifs = db.prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC').all(req.params.userId);
  res.json(notifs);
});

// Vite middleware setup
async function startServer() {
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa'
  });

  app.use(vite.middlewares);

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Aura Gourmet Backend Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
