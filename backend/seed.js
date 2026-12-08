const dotenv = require('dotenv');
const connectDB = require('./config/db');
const Product = require('./models/Product');
const SiteContent = require('./models/SiteContent');

dotenv.config();
connectDB();

const seedData = async () => {
  try {
    await Product.deleteMany();
    await SiteContent.deleteMany();

    // 1. Contenus CMS de la boutique
    await SiteContent.create({
      siteName: 'B-Luxe Parfums',
      promoBanner: 'Livraison gratuite partout au Maroc dès 500 DH + 2 échantillons offerts !',
      heroTitle: "L'Art de la Haute Parfumerie",
      heroSubtitle: 'Découvrez notre sélection exclusive de parfums authentiques : Designer, Oriental et Niche.',
      aboutText: 'B-Luxe Parfums vous propose les fragrances les plus prestigieuses avec garantie d’authenticité et livraison rapide partout au Maroc.',
      contactEmail: 'contact@bluxeparfums.ma',
      contactPhone: '+212 6 61 00 00 00',
    });

    // 2. Catalogue des 10 Parfums (liés aux noms exacts dans frontend/images/)
    const products = [
      {
        name: "La Nuit de L'Homme Eau de Toilette",
        slug: 'la-nuit-de-lhomme-ysl',
        category: 'Homme',
        brand: 'Yves Saint Laurent',
        price: 1150,
        stock: 14,
        image: "images/SAINT LAURENT LA NUIT DE L'HOMME.jpg",
        description: 'Un parfum de séduction et de mystère mêlant la fraîcheur de la cardamome à la profondeur du bois de cèdre et de la coumarine.',
        specs: 'Contenance : 100 ml | Concentration : Eau de Toilette | Notes : Cardamome, Lavande, Cèdre',
        views: 64,
      },
      {
        name: 'Le Male Le Parfum',
        slug: 'le-male-le-parfum-jpg',
        category: 'Homme',
        brand: 'Jean Paul Gaultier',
        price: 1350,
        stock: 10,
        image: 'images/JPG LE MALE.jpg',
        description: 'Un sillage oriental boisé intense où la cardamome épicée rencontre la lavande, l’iris et une vanille chaleureuse.',
        specs: 'Contenance : 125 ml | Concentration : Eau de Parfum Intense | Tenue : 10h+',
        views: 89,
      },
      {
        name: 'The One for Men Eau de Parfum',
        slug: 'the-one-edp-dolce-gabbana',
        category: 'Homme',
        brand: 'Dolce & Gabbana',
        price: 1200,
        stock: 12,
        image: 'images/DOLCE GABBANA THE ONE.jpg',
        description: 'Une fragrance élégante et sensuelle portée par des notes d’ambre, de tabac raffiné, de gingembre et de cardamome.',
        specs: 'Contenance : 100 ml | Concentration : Eau de Parfum | Famille : Boisé Épicé',
        views: 53,
      },
      {
        name: 'Dior Homme Intense',
        slug: 'dior-homme-intense',
        category: 'Homme',
        brand: 'Dior',
        price: 1450,
        stock: 8,
        image: 'images/DIOR HOMME INTENSE.jpg',
        description: 'Un parfum sophistiqué et noble dominé par l’iris de Toscane, la graine d’ambrette et le bois de cèdre de Virginie.',
        specs: 'Contenance : 100 ml | Concentration : Eau de Parfum Intense | Tenue : 12h',
        views: 95,
      },
      {
        name: 'Y Eau de Parfum',
        slug: 'y-eau-de-parfum-ysl',
        category: 'Homme',
        brand: 'Yves Saint Laurent',
        price: 1300,
        stock: 16,
        image: 'images/Y SAINT LAURENT.jpg',
        description: 'Une fougère sombre et fraîche associant pomme verte croquante, sauge aromatique et bois ambrés intenses.',
        specs: 'Contenance : 100 ml | Concentration : Eau de Parfum | Polyvalent jour & nuit',
        views: 78,
      },
      {
        name: 'Stronger With You Intensely',
        slug: 'stronger-with-you-intensely',
        category: 'Homme',
        brand: 'Emporio Armani',
        price: 1280,
        stock: 11,
        image: 'images/YOU ITENSELY.jpg',
        description: 'Une fragrance gourmande et addictive aux accords de poivre rose, marron glacé, cannelle, vanille et daim.',
        specs: 'Contenance : 100 ml | Concentration : Eau de Parfum Intense | Famille : Oriental Fougère',
        views: 102,
      },
      {
        name: 'Tobacco Vanille Private Blend',
        slug: 'tobacco-vanille-tom-ford',
        category: 'Mixte',
        brand: 'Tom Ford',
        price: 2600,
        stock: 5,
        image: 'images/TOM FORD TOBACCO VANILLE.jpg',
        description: 'Une création opulente et chaleureuse mariant feuilles de tabac épicées, vanille crémeuse, cacao et fruits secs.',
        specs: 'Contenance : 100 ml | Collection : Private Blend | Mixte Homme & Femme',
        views: 118,
      },
      {
        name: 'Le Beau Le Parfum',
        slug: 'le-beau-le-parfum-jpg',
        category: 'Homme',
        brand: 'Jean Paul Gaultier',
        price: 1320,
        stock: 9,
        image: 'images/JPG LE BEAU.jpg',
        description: 'Un parfum boisé ambré solaire combinant bois de coco, fève tonka, bois de santal et ananas frais.',
        specs: 'Contenance : 125 ml | Concentration : Eau de Parfum Intense | Sillage solaire',
        views: 84,
      },
      {
        name: 'Acqua di Giò Profondo',
        slug: 'acqua-di-gio-profondo',
        category: 'Homme',
        brand: 'Giorgio Armani',
        price: 1290,
        stock: 13,
        image: 'images/ACQUA DI GIO PROFONDO .jpg',
        description: 'Une plongée marine intense et minérale mêlant notes aquatiques, mandarine verte, romarin et patchouli.',
        specs: 'Contenance : 100 ml | Concentration : Eau de Parfum | Famille : Aromatique Aquatique',
        views: 71,
      },
      {
        name: 'Khamrah Eau de Parfum',
        slug: 'khamrah-lattafa',
        category: 'Mixte',
        brand: 'Lattafa',
        price: 490,
        stock: 20,
        image: 'images/KHAMRA.jpg',
        description: 'Un parfum oriental luxueux aux notes chaudes de cannelle, noix de muscade, dattes, praline, vanille et bois d’ambre.',
        specs: 'Contenance : 100 ml | Concentration : Eau de Parfum | Mixte Oriental Épicé',
        views: 135,
      },
    ];

    await Product.insertMany(products);
    console.log('✅ Les 10 parfums et contenus CMS ont été enregistrés dans MongoDB !');
    process.exit();
  } catch (error) {
    console.error('❌ Erreur seed :', error);
    process.exit(1);
  }
};

seedData();