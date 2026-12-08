const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true }, // Pour URL SEO
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    category: { type: String, required: true },
    brand: { type: String, default: 'Ma Boutique' },
    image: { type: String, required: true },
    stock: { type: Number, required: true, default: 10 },
    specs: { type: String }, // Détails techniques utiles pour le GEO (IA)
    views: { type: Number, default: 0 }, // KPI : produits les plus consultés
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);