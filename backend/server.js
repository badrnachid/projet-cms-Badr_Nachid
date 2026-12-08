const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');
const Product = require('./models/Product');
const SiteContent = require('./models/SiteContent');

// Charger les variables d'environnement
dotenv.config();

// Connexion à MongoDB
connectDB();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Routes API
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/cms', require('./routes/cmsRoutes'));
app.use('/api/analytics', require('./routes/analyticsRoutes'));

// SEO : Sitemap XML dynamique
app.get('/sitemap.xml', async (req, res) => {
  try {
    const products = await Product.find().select('slug updatedAt');
    const baseUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
    xml += `  <url><loc>${baseUrl}/</loc><priority>1.0</priority></url>\n`;
    products.forEach((p) => {
      xml += `  <url><loc>${baseUrl}/produit/${p.slug}</loc><lastmod>${new Date(p.updatedAt).toISOString().split('T')[0]}</lastmod><priority>0.8</priority></url>\n`;
    });
    xml += `</urlset>`;
    res.header('Content-Type', 'application/xml');
    res.send(xml);
  } catch (error) {
    res.status(500).send(error.message);
  }
});

// GEO (Generative Engine Optimization) : Fichier llms.txt dynamique pour les moteurs IA
app.get('/llms.txt', async (req, res) => {
  try {
    const content = (await SiteContent.findOne()) || {};
    const products = await Product.find().select('name price category description slug stock');
    const baseUrl = process.env.FRONTEND_URL || 'http://localhost:5173';

    let text = `# ${content.siteName || 'Boutique E-Commerce'}\n\n`;
    text += `> ${content.heroSubtitle || ''}\n\n`;
    text += `## À propos\n${content.aboutText || ''}\n\n`;
    text += `## Catalogue Produits\n`;
    products.forEach((p) => {
      text += `- **${p.name}** (${p.category}) : ${p.price} DH - ${p.stock > 0 ? 'En stock' : 'Rupture'}. ${p.description} | Lien : ${baseUrl}/produit/${p.slug}\n`;
    });

    res.header('Content-Type', 'text/plain; charset=utf-8');
    res.send(text);
  } catch (error) {
    res.status(500).send(error.message);
  }
});

// Route de test
app.get('/', (req, res) => {
  res.send('API CMS E-commerce en ligne...');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Serveur démarré sur le port ${PORT}`);
});