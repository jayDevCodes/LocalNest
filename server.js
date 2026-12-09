import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const app = express();
const PORT = process.env.PORT || 3000;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const products = [
  {
    id: 'silk-scarf',
    name: 'Ornament Silk Scarf',
    price: 38.56,
    category: 'Accessories',
    maker: 'Meera Studio',
    location: 'Jaipur, India',
    description: 'A lightweight silk scarf with a hand-finished ornamental print. Each piece is made in small batches by a local textile maker.',
    image: 'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?auto=format&fit=crop&w=900&q=90',
    badge: 'Handmade',
    rating: 4.9,
    stock: 8
  },
  {
    id: 'corduroy-cap',
    name: 'Corduroy Cap',
    price: 47.99,
    category: 'Accessories',
    maker: 'Sunday Goods',
    location: 'Portland, USA',
    description: 'A relaxed everyday cap cut from soft cotton corduroy, finished with a curved brim and an easy adjustable back.',
    image: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=900&q=90',
    badge: 'Small batch',
    rating: 4.8,
    stock: 12
  },
  {
    id: 'ceramic-tumbler',
    name: 'Ceramic Tumbler Set',
    price: 32.50,
    category: 'Homeware',
    maker: 'Clay & Kin',
    location: 'Jaipur, India',
    description: 'Two tactile ceramic tumblers with a soft glaze. Hand-thrown and finished one piece at a time.',
    image: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=900&q=90',
    badge: 'Made to order',
    rating: 5.0,
    stock: 6
  },
  {
    id: 'cat-mug',
    name: 'Little Cat Mug',
    price: 29.00,
    category: 'Homeware',
    maker: 'Momo Ceramics',
    location: 'Brooklyn, USA',
    description: 'A playful ceramic mug inspired by a favourite little companion. A cheerful handmade piece for slow mornings.',
    image: 'https://images.unsplash.com/photo-1577937927133-66ef06acdf18?auto=format&fit=crop&w=900&q=90',
    badge: 'Maker favourite',
    rating: 4.9,
    stock: 9
  },
  {
    id: 'soy-candle',
    name: 'Sunday Soy Candle',
    price: 24.00,
    category: 'Homeware',
    maker: 'The Little Wick',
    location: 'Austin, USA',
    description: 'A small-batch soy candle poured by hand with a gentle botanical scent for a quiet evening at home.',
    image: 'https://images.unsplash.com/photo-1602874801007-bd458bb1b8b6?auto=format&fit=crop&w=900&q=90',
    badge: 'Plant based',
    rating: 4.7,
    stock: 14
  },
  {
    id: 'woven-bag',
    name: 'Everyday Woven Tote',
    price: 54.00,
    category: 'Accessories',
    maker: 'Nila Collective',
    location: 'Jaipur, India',
    description: 'A sturdy woven tote designed for market mornings, library trips and all the little things in between.',
    image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=90',
    badge: 'Locally made',
    rating: 4.8,
    stock: 5
  },
  {
    id: 'vase',
    name: 'Soft Form Vase',
    price: 62.00,
    category: 'Decor',
    maker: 'Clay & Kin',
    location: 'Jaipur, India',
    description: 'An organic sculptural vase with a gentle matte finish. Looks lovely with a single stem or on its own.',
    image: 'https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=900&q=90',
    badge: 'Hand shaped',
    rating: 4.9,
    stock: 4
  },
  {
    id: 'notebook',
    name: 'Everyday Sketchbook',
    price: 18.50,
    category: 'Stationery',
    maker: 'Paper Sunday',
    location: 'London, UK',
    description: 'A beautifully simple sketchbook made with recycled paper and a sturdy, thread-bound cover.',
    image: 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?auto=format&fit=crop&w=900&q=90',
    badge: 'Recycled',
    rating: 4.8,
    stock: 20
  }
];

const marketEvent = {
  id: 'local-makers-market',
  title: 'Local market',
  dates: 'Jan 16–18, 2027',
  location: 'Old Town Makers Hall',
  subtitle: '3 days of makers, music and good vibes',
  description: 'Meet the people behind your favourite local finds. Discover handmade goods, live music, tiny workshops and plenty of good food.',
  status: 'Upcoming',
  image: 'https://images.unsplash.com/photo-1531058020387-3be344556be6?auto=format&fit=crop&w=1200&q=90'
};

const cart = [];
const favorites = new Set();
const eventBookings = [];

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'LocalNest API' });
});

app.get('/api/products', (req, res) => {
  const search = String(req.query.search || '').trim().toLowerCase();
  const category = String(req.query.category || 'All');
  const sort = String(req.query.sort || 'featured');

  let result = products.filter((product) => {
    const matchesCategory = category === 'All' || product.category === category;
    const matchesSearch = !search || [product.name, product.maker, product.category, product.location]
      .some((value) => value.toLowerCase().includes(search));
    return matchesCategory && matchesSearch;
  });

  if (sort === 'price-low') result = result.sort((a, b) => a.price - b.price);
  if (sort === 'price-high') result = result.sort((a, b) => b.price - a.price);
  if (sort === 'rating') result = result.sort((a, b) => b.rating - a.rating);

  res.json({ products: result, total: result.length });
});

app.get('/api/products/:id', (req, res) => {
  const product = products.find((item) => item.id === req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found.' });
  res.json({ product });
});

app.get('/api/event', (_req, res) => {
  res.json({ event: marketEvent });
});

app.get('/api/favorites', (_req, res) => {
  res.json({ favorites: [...favorites] });
});

app.post('/api/favorites/:productId', (req, res) => {
  const product = products.find((item) => item.id === req.params.productId);
  if (!product) return res.status(404).json({ message: 'Product not found.' });

  const wasSaved = favorites.has(product.id);
  const requestedSaved = typeof req.body?.saved === 'boolean' ? req.body.saved : !wasSaved;
  if (requestedSaved) favorites.add(product.id);
  else favorites.delete(product.id);

  res.json({
    message: requestedSaved ? 'Added to favourites.' : 'Removed from favourites.',
    saved: requestedSaved,
    favorites: [...favorites]
  });
});

app.get('/api/cart', (_req, res) => {
  const items = cart.map((item) => ({
    ...item,
    product: products.find((product) => product.id === item.productId)
  }));
  const total = items.reduce((sum, item) => sum + item.quantity * item.product.price, 0);
  res.json({ items, itemCount: items.reduce((sum, item) => sum + item.quantity, 0), total });
});

app.post('/api/cart', (req, res) => {
  const { productId, quantity = 1 } = req.body || {};
  const product = products.find((item) => item.id === productId);
  const amount = Number(quantity);

  if (!product) return res.status(404).json({ message: 'Product not found.' });
  if (!Number.isInteger(amount) || amount < 1 || amount > 20) {
    return res.status(400).json({ message: 'Quantity must be between 1 and 20.' });
  }

  const existing = cart.find((item) => item.productId === productId);
  if (existing) existing.quantity = Math.min(20, existing.quantity + amount);
  else cart.push({ productId, quantity: amount });

  res.status(201).json({ message: product.name + ' added to your bag.', cart });
});

app.patch('/api/cart/:productId', (req, res) => {
  const item = cart.find((entry) => entry.productId === req.params.productId);
  const quantity = Number(req.body?.quantity);
  if (!item) return res.status(404).json({ message: 'This item is not in your bag.' });
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
    return res.status(400).json({ message: 'Quantity must be between 1 and 20.' });
  }
  item.quantity = quantity;
  res.json({ message: 'Bag updated.', cart });
});

app.delete('/api/cart/:productId', (req, res) => {
  const index = cart.findIndex((item) => item.productId === req.params.productId);
  if (index === -1) return res.status(404).json({ message: 'This item is not in your bag.' });
  cart.splice(index, 1);
  res.json({ message: 'Item removed from your bag.', cart });
});

app.post('/api/event-bookings', (req, res) => {
  const { name, email, tickets = 1 } = req.body || {};
  const count = Number(tickets);

  if (!name || String(name).trim().length < 2) {
    return res.status(400).json({ message: 'Please enter your name.' });
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email))) {
    return res.status(400).json({ message: 'Please enter a valid email address.' });
  }
  if (!Number.isInteger(count) || count < 1 || count > 10) {
    return res.status(400).json({ message: 'Choose between 1 and 10 tickets.' });
  }

  const booking = {
    id: 'LN-' + Date.now().toString(36).toUpperCase(),
    name: String(name).trim(),
    email: String(email).trim(),
    tickets: count,
    event: marketEvent.title,
    status: 'Request received'
  };
  eventBookings.push(booking);
  res.status(201).json({ message: 'Your market RSVP has been received.', booking });
});

app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log('LocalNest is running at http://localhost:' + PORT);
});
