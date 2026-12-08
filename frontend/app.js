const API_URL = 'http://localhost:5000/api';
let allProducts = [];
let cart = JSON.parse(localStorage.getItem('cms_cart')) || [];

// Initialisation au chargement de la page
document.addEventListener('DOMContentLoaded', () => {
  trackVisitor();
  loadCmsContent();
  loadProducts();
  updateCartUI();

  // Recherche et filtres
  document.getElementById('search-input').addEventListener('input', filterProducts);
  document.getElementById('category-select').addEventListener('change', filterProducts);

  // Ouvrir panier
  document.getElementById('open-cart-btn').addEventListener('click', () => {
    renderCartModal();
    document.getElementById('cart-modal').classList.add('active');
  });

  // Soumission de la commande
  document.getElementById('checkout-form').addEventListener('submit', submitOrder);
});

// 1. Enregistrer la visite (KPI Trafic)
async function trackVisitor() {
  const isNewSession = !sessionStorage.getItem('visited');
  if (isNewSession) sessionStorage.setItem('visited', 'true');
  try {
    await fetch(`${API_URL}/analytics/visit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isNewSession }),
    });
  } catch (err) {
    console.error('Erreur tracking:', err);
  }
}

// 2. Charger les contenus du CMS (Titres, Bannières, Footer, SEO)
async function loadCmsContent() {
  try {
    const res = await fetch(`${API_URL}/cms`);
    const cms = await res.json();

    document.getElementById('promo-banner').textContent = cms.promoBanner;
    document.getElementById('site-logo').textContent = cms.siteName;
    document.getElementById('hero-title').textContent = cms.heroTitle;
    document.getElementById('hero-subtitle').textContent = cms.heroSubtitle;
    document.getElementById('about-text').textContent = cms.aboutText;
    document.getElementById('contact-email').textContent = cms.contactEmail;
    document.getElementById('contact-phone').textContent = cms.contactPhone;

    // Mise à jour dynamique SEO
    document.title = `${cms.siteName} | Boutique en ligne`;
    document.getElementById('seo-desc').setAttribute('content', cms.heroSubtitle);
  } catch (err) {
    console.error('Erreur CMS:', err);
  }
}

// 3. Charger les produits depuis MongoDB
async function loadProducts() {
  try {
    const res = await fetch(`${API_URL}/products`);
    allProducts = await res.json();

    // Remplir le menu des catégories dynamiquement
    const categories = ['Toutes', ...new Set(allProducts.map((p) => p.category))];
    const select = document.getElementById('category-select');
    select.innerHTML = categories.map((c) => `<option value="${c}">${c}</option>`).join('');

    renderProducts(allProducts);
    updateGeoSchema(allProducts);
  } catch (err) {
    document.getElementById('products-grid').innerHTML = '<p>Erreur de chargement des produits.</p>';
  }
}

// Afficher la grille produits
function renderProducts(products) {
  const grid = document.getElementById('products-grid');
  if (products.length === 0) {
    grid.innerHTML = '<p>Aucun produit disponible pour le moment. Ajoutez-en depuis le Back-Office !</p>';
    return;
  }

  grid.innerHTML = products
    .map(
      (p) => `
    <div class="product-card">
      <img src="${p.image}" alt="${p.name}" onerror="this.src='https://via.placeholder.com/300x200?text=Produit'" />
      <div class="product-info">
        <span class="product-category">${p.category}</span>
        <h3 class="product-title">${p.name}</h3>
        <p class="product-desc">${p.description.substring(0, 75)}...</p>
        <small style="color: ${p.stock > 0 ? '#16a34a' : '#dc2626'}; font-weight:600;">
          ${p.stock > 0 ? `En stock (${p.stock})` : 'Rupture de stock'}
        </small>
      </div>
      <div class="product-footer">
        <span class="product-price">${p.price} DH</span>
        <div>
          <button class="btn btn-dark" onclick="viewProduct('${p.slug}')">Détails</button>
          <button class="btn btn-primary" ${p.stock <= 0 ? 'disabled' : ''} onclick="addToCart('${p._id}')">+ Panier</button>
        </div>
      </div>
    </div>
  `
    )
    .join('');
}

// Filtrer recherche / catégorie
function filterProducts() {
  const search = document.getElementById('search-input').value.toLowerCase();
  const category = document.getElementById('category-select').value;

  const filtered = allProducts.filter((p) => {
    const matchCat = category === 'Toutes' || p.category === category;
    const matchText = p.name.toLowerCase().includes(search) || p.description.toLowerCase().includes(search);
    return matchCat && matchText;
  });

  renderProducts(filtered);
}

// 4. Voir détails produit (et incrémenter les vues dans MongoDB pour le KPI)
async function viewProduct(slug) {
  try {
    const res = await fetch(`${API_URL}/products/${slug}`);
    const p = await res.json();

    document.getElementById('product-detail-body').innerHTML = `
      <img src="${p.image}" alt="${p.name}" style="width:100%; height:250px; object-fit:cover; border-radius:8px; margin-bottom:15px;" />
      <span class="product-category">${p.category} | Marque : ${p.brand}</span>
      <h2 style="margin: 8px 0;">${p.name}</h2>
      <p style="margin-bottom: 12px; color:#334155;">${p.description}</p>
      ${p.specs ? `<p style="background:#f1f5f9; padding:10px; border-radius:6px; margin-bottom:12px;"><strong>Spécifications :</strong> ${p.specs}</p>` : ''}
      <p style="font-size:1.3rem; font-weight:700; color:#2563eb; margin-bottom:15px;">${p.price} DH</p>
      <button class="btn btn-primary" style="width:100%;" ${p.stock <= 0 ? 'disabled' : ''} onclick="addToCart('${p._id}'); closeModal('product-modal');">
        Ajouter au panier
      </button>
    `;
    document.getElementById('product-modal').classList.add('active');
  } catch (err) {
    alert('Impossible de charger les détails.');
  }
}

// 5. Gestion du Panier
function addToCart(productId) {
  const product = allProducts.find((p) => p._id === productId);
  if (!product) return;

  const existing = cart.find((item) => item.product === productId);
  if (existing) {
    if (existing.quantity < product.stock) existing.quantity += 1;
    else return alert('Stock maximum atteint');
  } else {
    cart.push({ product: product._id, name: product.name, price: product.price, quantity: 1 });
  }

  saveCart();
  updateCartUI();
}

function removeFromCart(index) {
  cart.splice(index, 1);
  saveCart();
  updateCartUI();
  renderCartModal();
}

function saveCart() {
  localStorage.setItem('cms_cart', JSON.stringify(cart));
}

function updateCartUI() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  document.getElementById('cart-count').textContent = count;
}

function renderCartModal() {
  const container = document.getElementById('cart-items');
  const totalEl = document.getElementById('cart-total');

  if (cart.length === 0) {
    container.innerHTML = '<p>Votre panier est vide.</p>';
    totalEl.textContent = '0';
    return;
  }

  let total = 0;
  container.innerHTML = cart
    .map((item, idx) => {
      total += item.price * item.quantity;
      return `
      <div style="display:flex; justify-content:space-between; align-items:center; padding:8px 0; border-bottom:1px solid #eee;">
        <span>${item.name} (x${item.quantity})</span>
        <div>
          <strong>${item.price * item.quantity} DH</strong>
          <button class="btn btn-danger" style="margin-left:8px;" onclick="removeFromCart(${idx})">X</button>
        </div>
      </div>
    `;
    })
    .join('');

  totalEl.textContent = total;
}

// 6. Valider la commande
async function submitOrder(e) {
  e.preventDefault();
  if (cart.length === 0) return alert('Votre panier est vide !');

  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const orderData = {
    customer: {
      fullName: document.getElementById('cust-name').value,
      email: document.getElementById('cust-email').value,
      phone: document.getElementById('cust-phone').value,
      city: document.getElementById('cust-city').value,
      address: document.getElementById('cust-address').value,
    },
    items: cart,
    totalAmount,
  };

  try {
    const res = await fetch(`${API_URL}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderData),
    });

    if (res.ok) {
      alert('Commande enregistrée avec succès ! Merci pour votre achat.');
      cart = [];
      saveCart();
      updateCartUI();
      closeModal('cart-modal');
      document.getElementById('checkout-form').reset();
      loadProducts();
    } else {
      alert('Erreur lors de la validation.');
    }
  } catch (err) {
    alert('Erreur serveur.');
  }
}

// 7. Mise à jour dynamique JSON-LD (GEO)
function updateGeoSchema(products) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: products.map((p, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'Product',
        name: p.name,
        description: p.description,
        offers: {
          '@type': 'Offer',
          priceCurrency: 'MAD',
          price: p.price,
          availability: p.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
        },
      },
    })),
  };
  document.getElementById('json-ld-schema').textContent = JSON.stringify(schema);
}

function closeModal(id) {
  document.getElementById(id).classList.remove('active');
}