const API_URL = 'http://localhost:5000/api';

let allProducts = [];
let cart = JSON.parse(localStorage.getItem('bluxe_cart')) || [];

// Initialisation au chargement de la page
document.addEventListener('DOMContentLoaded', () => {
  loadCmsContent();
  loadProducts();
  updateCartUI();
  trackVisit();
});

// Enregistrer une visite pour les KPI
async function trackVisit() {
  try {
    await fetch(`${API_URL}/analytics/visit`, { method: 'POST' });
  } catch (err) {
    // Ignorer silencieusement si l'endpoint n'est pas actif
  }
}

// Charger le contenu éditorial & SEO depuis le CMS
async function loadCmsContent() {
  try {
    const res = await fetch(`${API_URL}/content`);
    if (!res.ok) return;
    const data = await res.json();

    if (data.siteName) {
      const siteNameEl = document.getElementById('site-name');
      if (siteNameEl) siteNameEl.textContent = data.siteName;
    }
    if (data.promoBanner) {
      const promoEl = document.getElementById('promo-banner');
      if (promoEl) promoEl.textContent = data.promoBanner;
    }
    if (data.heroTitle) {
      const heroTitleEl = document.getElementById('hero-title');
      if (heroTitleEl) heroTitleEl.textContent = data.heroTitle;
    }
    if (data.heroSubtitle) {
      const heroSubEl = document.getElementById('hero-subtitle');
      if (heroSubEl) heroSubEl.textContent = data.heroSubtitle;
    }
    if (data.aboutText) {
      const aboutEl = document.getElementById('about-text');
      if (aboutEl) aboutEl.textContent = data.aboutText;
    }
    if (data.contactEmail || data.contactPhone) {
      const contactEl = document.getElementById('contact-info');
      if (contactEl) {
        const parts = [];
        if (data.contactEmail) parts.push(`Email : ${data.contactEmail}`);
        if (data.contactPhone) parts.push(`Tél : ${data.contactPhone}`);
        contactEl.textContent = parts.join(' | ');
      }
    }
    if (data.metaTitle) {
      document.title = data.metaTitle;
      const metaTitleEl = document.getElementById('meta-title');
      if (metaTitleEl) metaTitleEl.textContent = data.metaTitle;
    }
    if (data.metaDescription) {
      const metaDescEl = document.getElementById('meta-desc');
      if (metaDescEl) metaDescEl.setAttribute('content', data.metaDescription);
    }
  } catch (err) {
    console.error('Erreur chargement CMS :', err);
  }
}

// Charger tous les parfums depuis l'API
async function loadProducts() {
  const grid = document.getElementById('products-grid');
  try {
    const res = await fetch(`${API_URL}/products`);
    if (!res.ok) throw new Error('Erreur réseau');
    allProducts = await res.json();

    populateCategories(allProducts);
    renderProducts(allProducts);
    updateJsonLd(allProducts);
  } catch (err) {
    console.error('Erreur chargement produits :', err);
    if (grid) {
      grid.innerHTML = '<p>Erreur de chargement des produits. Vérifiez que le serveur back-end tourne sur le port 5000.</p>';
    }
  }
}

// Remplir dynamiquement le menu déroulant des catégories
function populateCategories(products) {
  const select = document.getElementById('category-filter');
  if (!select) return;

  const categories = [...new Set(products.map(p => p.category).filter(Boolean))];
  select.innerHTML = '<option value="all">Toutes les collections</option>';
  categories.forEach(cat => {
    const option = document.createElement('option');
    option.value = cat;
    option.textContent = cat;
    select.appendChild(option);
  });
}

// Afficher la grille des parfums
function renderProducts(products) {
  const grid = document.getElementById('products-grid');
  if (!grid) return;

  if (!products || products.length === 0) {
    grid.innerHTML = '<p>Aucun parfum ne correspond à votre recherche.</p>';
    return;
  }

  grid.innerHTML = products.map(product => `
    <article class="product-card">
      <div style="cursor: pointer;" onclick="openProductDetail('${product._id}')">
        <img src="${product.image}" alt="${product.name}" onerror="this.src='https://via.placeholder.com/300x300?text=B-Luxe+Parfum'" />
        <div class="product-info">
          <div class="product-category">${product.brand ? product.brand + ' • ' : ''}${product.category || 'Collection'}</div>
          <h3 class="product-title">${product.name}</h3>
          <p class="product-desc">${product.description ? product.description.substring(0, 95) + '...' : ''}</p>
        </div>
      </div>
      <div class="product-footer">
        <span class="product-price">${product.price} DH</span>
        <button class="btn btn-primary" onclick="addToCart('${product._id}')" ${product.stock <= 0 ? 'disabled' : ''}>
          ${product.stock > 0 ? 'Ajouter' : 'Épuisé'}
        </button>
      </div>
    </article>
  `).join('');
}

// Filtrer les parfums par recherche et catégorie
function filterProducts() {
  const searchInput = document.getElementById('search-input');
  const categorySelect = document.getElementById('category-filter');

  const query = searchInput ? searchInput.value.toLowerCase().trim() : '';
  const category = categorySelect ? categorySelect.value : 'all';

  const filtered = allProducts.filter(p => {
    const matchCat = category === 'all' || p.category === category;
    const matchText =
      (p.name && p.name.toLowerCase().includes(query)) ||
      (p.brand && p.brand.toLowerCase().includes(query)) ||
      (p.description && p.description.toLowerCase().includes(query));
    return matchCat && matchText;
  });

  renderProducts(filtered);
}

// Ouvrir la fiche détaillée d'un parfum + incrémenter les vues KPI
async function openProductDetail(productId) {
  const product = allProducts.find(p => p._id === productId);
  if (!product) return;

  // Incrémenter le compteur de vues côté serveur
  try {
    await fetch(`${API_URL}/products/${productId}`);
  } catch (err) {
    // Ignorer si indisponible
  }

  const content = document.getElementById('product-detail-content');
  if (!content) return;

  content.innerHTML = `
    <div style="text-align: center; margin-bottom: 18px;">
      <img src="${product.image}" alt="${product.name}" style="max-height: 240px; object-fit: contain;" />
    </div>
    <div class="product-category">${product.brand ? product.brand + ' • ' : ''}${product.category || ''}</div>
    <h2 style="font-family: 'Playfair Display', Georgia, serif; margin: 8px 0 12px;">${product.name}</h2>
    <p style="color: #52525b; margin-bottom: 14px; line-height: 1.6;">${product.description}</p>
    ${product.specs ? `<p style="background: #faf9f6; padding: 10px 14px; border-left: 3px solid #c59d5f; font-size: 0.88rem; margin-bottom: 16px;"><strong>Caractéristiques :</strong> ${product.specs}</p>` : ''}
    <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 20px; padding-top: 15px; border-top: 1px solid #e4e4e7;">
      <span style="font-size: 1.4rem; font-weight: 700;">${product.price} DH</span>
      <button class="btn btn-primary" onclick="addToCart('${product._id}'); closeModal('product-modal');" ${product.stock <= 0 ? 'disabled' : ''}>
        ${product.stock > 0 ? 'Ajouter au panier' : 'Rupture de stock'}
      </button>
    </div>
  `;

  document.getElementById('product-modal').classList.add('active');
}

// Gestion du Panier
function addToCart(productId) {
  const product = allProducts.find(p => p._id === productId);
  if (!product) return;

  const existing = cart.find(item => item.productId === productId);
  if (existing) {
    if (existing.quantity < product.stock) {
      existing.quantity += 1;
    } else {
      alert('Stock maximum atteint pour ce parfum.');
      return;
    }
  } else {
    cart.push({
      productId: product._id,
      name: product.name,
      price: product.price,
      quantity: 1
    });
  }

  saveCart();
  updateCartUI();
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.productId !== productId);
  saveCart();
  updateCartUI();
}

function saveCart() {
  localStorage.setItem('bluxe_cart', JSON.stringify(cart));
}

function updateCartUI() {
  const countEl = document.getElementById('cart-count');
  const itemsEl = document.getElementById('cart-items');
  const totalEl = document.getElementById('cart-total');

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (countEl) countEl.textContent = totalItems;
  if (totalEl) totalEl.textContent = totalPrice;

  if (itemsEl) {
    if (cart.length === 0) {
      itemsEl.innerHTML = '<p style="color: #71717a;">Votre panier est vide.</p>';
    } else {
      itemsEl.innerHTML = cart.map(item => `
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid #f4f4f5;">
          <div>
            <strong>${item.name}</strong><br />
            <small style="color: #71717a;">${item.quantity} × ${item.price} DH</small>
          </div>
          <div style="display: flex; align-items: center; gap: 10px;">
            <strong>${item.quantity * item.price} DH</strong>
            <button type="button" class="btn btn-danger" onclick="removeFromCart('${item.productId}')">Retirer</button>
          </div>
        </div>
      `).join('');
    }
  }
}

function openCart() {
  updateCartUI();
  document.getElementById('cart-modal').classList.add('active');
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.remove('active');
}

// Validation d'une commande client
async function submitOrder(event) {
  event.preventDefault();
  if (cart.length === 0) {
    alert('Votre panier est vide.');
    return;
  }

  const orderData = {
    customerName: document.getElementById('cust-name').value.trim(),
    customerEmail: document.getElementById('cust-email').value.trim(),
    customerPhone: document.getElementById('cust-phone').value.trim(),
    shippingAddress: document.getElementById('cust-address').value.trim(),
    items: cart.map(item => ({
      product: item.productId,
      name: item.name,
      price: item.price,
      quantity: item.quantity
    })),
    totalAmount: cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  };

  try {
    const res = await fetch(`${API_URL}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderData)
    });

    if (!res.ok) throw new Error('Erreur lors de la commande');

    alert('Merci ! Votre commande B-Luxe Parfums a été enregistrée avec succès.');
    cart = [];
    saveCart();
    updateCartUI();
    document.getElementById('checkout-form').reset();
    closeModal('cart-modal');
    loadProducts(); // Rafraîchir les stocks
  } catch (err) {
    console.error('Erreur commande :', err);
    alert("Impossible d'enregistrer la commande. Vérifiez le serveur.");
  }
}

// Générer les données structurées JSON-LD (Schema.org) pour le SEO / GEO
function updateJsonLd(products) {
  const scriptEl = document.getElementById('json-ld-schema');
  if (!scriptEl) return;

  const schema = {
    "@context": "https://schema.org",
    "@type": "Store",
    "name": "B-Luxe Parfums",
    "description": "Boutique en ligne de haute parfumerie authentique.",
    "hasOfferCatalog": {
      "@type": "OfferCatalog",
      "name": "Catalogue Parfums",
      "itemListElement": products.map((p, index) => ({
        "@type": "ListItem",
        "position": index + 1,
        "item": {
          "@type": "Product",
          "name": p.name,
          "brand": p.brand || "B-Luxe",
          "description": p.description,
          "offers": {
            "@type": "Offer",
            "priceCurrency": "MAD",
            "price": p.price,
            "availability": p.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock"
          }
        }
      }))
    }
  };

  scriptEl.textContent = JSON.stringify(schema);
}