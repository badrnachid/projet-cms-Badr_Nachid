# B-Luxe Parfums — Boutique E-Commerce avec CMS & Dashboard KPI

Application web e-commerce full-stack dédiée à la haute parfumerie, intégrant un système de gestion de contenu (CMS) complet, un tableau de bord analytique (KPI) et des optimisations SEO / GEO.

## Stack Technique

- **Front-End :** HTML5, CSS3, JavaScript (Vanilla), Chart.js
- **Back-End :** Node.js, Express.js, Mongoose
- **Base de Données :** MongoDB Atlas
- **SEO & GEO :** Balises sémantiques dynamiques, données structurées JSON-LD (`schema.org`), génération dynamique de `/sitemap.xml` et `/llms.txt`

## Architecture du Projet

```text
projet-cms-Badr_Nachid/
├── backend/
│   ├── config/          # Connexion MongoDB Atlas
│   ├── models/          # Schémas Mongoose (Product, Order, SiteContent, Analytics)
│   ├── routes/          # Endpoints API REST (CRUD produits, commandes, CMS, KPI, SEO/GEO)
│   ├── seed.js          # Script d'initialisation du catalogue et des contenus CMS
│   └── server.js        # Serveur Express (Port 5000)
└── frontend/
    ├── images/          # Visuels haute définition des parfums
    ├── index.html       # Boutique client (Storefront)
    ├── admin.html       # Back-Office CMS & Dashboard KPI
    ├── style.css        # Feuille de style responsive
    ├── app.js           # Logique client, panier, filtres et JSON-LD dynamique
    └── admin.js         # Logique Back-Office, graphiques Chart.js et gestion CMS
