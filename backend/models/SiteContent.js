const mongoose = require('mongoose');

const siteContentSchema = new mongoose.Schema(
  {
    siteName: { type: String, default: 'Ma Boutique E-Commerce' },
    heroTitle: { type: String, default: 'Découvrez nos meilleures offres' },
    heroSubtitle: { type: String, default: 'Qualité premium et livraison rapide partout au Maroc.' },
    promoBanner: { type: String, default: 'Livraison gratuite à partir de 300 DH !' },
    aboutText: {
      type: String,
      default: 'Bienvenue sur notre boutique officielle. Nous sélectionnons les meilleurs produits pour vous.',
    },
    contactEmail: { type: String, default: 'contact@maboutique.ma' },
    contactPhone: { type: String, default: '+212 6 00 00 00 00' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SiteContent', siteContentSchema);