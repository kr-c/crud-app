require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

// --- ENV vars ---
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI;
const API_KEY = process.env.API_KEY || '12345';
const APIGEE_ONLY = process.env.APIGEE_ONLY === 'true';
const APIGEE_SECRET = process.env.APIGEE_SECRET || '';

// --- App setup ---
const app = express();
app.use(express.json());
app.use(cors());

// --- Apigee-only middleware ---
if (APIGEE_ONLY) {
  app.use((req, res, next) => {
    if (req.headers['x-apigee-proxy'] !== APIGEE_SECRET) {
      return res.status(403).json({ error: 'Forbidden: must come via Apigee' });
    }
    next();
  });
}

// --- DB model ---
const productSchema = new mongoose.Schema({
  name: String,
  price: Number,
  description: String
});
const Product = mongoose.model('Product', productSchema);

// --- Health ---
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'crud-app' });
});

// --- API key protected route ---
app.get('/secure-data', (req, res) => {
  const key = req.headers['x-api-key'];
  if (key !== API_KEY) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  res.json({ secret: 'This is protected data' });
});

// --- CRUD endpoints ---
app.post('/products', async (req, res) => {
  try {
    const product = new Product(req.body);
    await product.save();
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/products', async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/products/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Not found' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/products/:id', async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!product) return res.status(404).json({ error: 'Not found' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/products/:id', async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ error: 'Not found' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- Delay (simulate latency) ---
app.get('/delay', async (req, res) => {
  const ms = parseInt(req.query.ms) || 5000;
  await new Promise(resolve => setTimeout(resolve, ms));
  res.json({ message: `Delayed ${ms}ms` });
});

// --- Start ---
mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  })
  .catch(err => console.error('MongoDB connection error:', err));
