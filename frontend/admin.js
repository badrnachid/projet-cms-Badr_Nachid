const API_URL = 'http://localhost:5000/api';
let salesChartInstance = null;
let trafficChartInstance = null;

document.addEventListener('DOMContentLoaded', () => {
  loadDashboard();
  loadAdminProducts();
  loadAdminOrders();
  loadCmsForm();

  document.getElementById('add-product-form').addEventListener('submit', handleAddProduct);
  document.getElementById('cms-form').addEventListener('submit', handleSaveCms);
});

// Changement d'onglet dans le Back-Office
function switchTab(tabName, btn) {
  document.querySelectorAll('.admin-section').forEach((sec) => sec.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));

  document.getElementById(`tab-${tabName}`).classList.add('active');
  btn.classList.add('active');

  if (tabName === 'dashboard') loadDashboard();
  if (tabName === 'products') loadAdminProducts();
  if (tabName === 'orders') loadAdminOrders();
}

// ================= 1. DASHBOARD & KPI =================
async function loadDashboard() {
  try {
    const res = await fetch(`${API_URL}/analytics/dashboard`);
    const data = await res.json();

    // Cartes KPI
    document.getElementById('kpi-revenue').textContent = `${data.kpis.totalRevenue} DH`;
    document.getElementById('kpi-orders').textContent = data.kpis.totalOrders;
    document.getElementById('kpi-customers').textContent = data.kpis.uniqueCustomers;
    document.getElementById('kpi-visitors').textContent = data.kpis.totalVisitors;
    document.getElementById('kpi-pageviews').textContent = data.kpis.totalPageViews;

    // Tableau des produits les plus consultés
    const topBody = document.getElementById('top-products-body');
    topBody.innerHTML = data.topProducts
      .map(
        (p) => `
      <tr>
        <td>${p.name}</td>
        <td>${p.category}</td>
        <td>${p.price} DH</td>
        <td>${p.stock}</td>
        <td><strong>${p.views} vues</strong></td>
      </tr>
    `
      )
      .join('');

    // Graphique Chiffre d'affaires
    renderSalesChart(data.salesChart);

    // Graphique Trafic
    renderTrafficChart(data.trafficHistory);
  } catch (err) {
    console.error('Erreur Dashboard:', err);
  }
}

function renderSalesChart(salesData) {
  const ctx = document.getElementById('salesChart').getContext('2d');
  if (salesChartInstance) salesChartInstance.destroy();

  salesChartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: salesData.map((d) => d.date),
      datasets: [
        {
          label: "Chiffre d'affaires (DH)",
          data: salesData.map((d) => d.revenue),
          backgroundColor: '#2563eb',
        },
      ],
    },
  });
}

function renderTrafficChart(trafficData) {
  const ctx = document.getElementById('trafficChart').getContext('2d');
  if (trafficChartInstance) trafficChartInstance.destroy();

  trafficChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: trafficData.map((d) => d.date),
      datasets: [
        {
          label: 'Visiteurs',
          data: trafficData.map((d) => d.visitors),
          borderColor: '#16a34a',
          tension: 0.3,
        },
        {
          label: 'Pages vues',
          data: trafficData.map((d) => d.pageViews),
          borderColor: '#f59e0b',
          tension: 0.3,
        },
      ],
    },
  });
}

// ================= 2. GESTION DES PRODUITS =================
async function loadAdminProducts() {
  try {
    const res = await fetch(`${API_URL}/products`);
    const products = await res.json();

    const tbody = document.getElementById('admin-products-body');
    tbody.innerHTML = products
      .map(
        (p) => `
      <tr>
        <td><img src="${p.image}" alt="${p.name}" style="width:50px; height:50px; object-fit:cover; border-radius:4px;" /></td>
        <td>${p.name}</td>
        <td>${p.category}</td>
        <td>${p.price} DH</td>
        <td>${p.stock}</td>
        <td>
          <button class="btn btn-danger" onclick="deleteProduct('${p._id}')">Supprimer</button>
        </td>
      </tr>
    `
      )
      .join('');
  } catch (err) {
    console.error('Erreur chargement produits:', err);
  }
}

async function handleAddProduct(e) {
  e.preventDefault();
  const newProduct = {
    name: document.getElementById('p-name').value,
    category: document.getElementById('p-category').value,
    brand: document.getElementById('p-brand').value || 'Boutique Officielle',
    price: Number(document.getElementById('p-price').value),
    stock: Number(document.getElementById('p-stock').value),
    image: document.getElementById('p-image').value,
    description: document.getElementById('p-desc').value,
    specs: document.getElementById('p-specs').value,
  };

  try {
    const res = await fetch(`${API_URL}/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newProduct),
    });

    if (res.ok) {
      alert('Produit ajouté avec succès !');
      document.getElementById('add-product-form').reset();
      loadAdminProducts();
    } else {
      alert("Erreur lors de l'ajout du produit.");
    }
  } catch (err) {
    alert('Erreur serveur.');
  }
}

async function deleteProduct(id) {
  if (!confirm('Voulez-vous vraiment supprimer ce produit ?')) return;
  try {
    await fetch(`${API_URL}/products/${id}`, { method: 'DELETE' });
    loadAdminProducts();
  } catch (err) {
    alert('Erreur suppression.');
  }
}

// ================= 3. GESTION DES COMMANDES =================
async function loadAdminOrders() {
  try {
    const res = await fetch(`${API_URL}/orders`);
    const orders = await res.json();

    const tbody = document.getElementById('admin-orders-body');
    tbody.innerHTML = orders
      .map(
        (o) => `
      <tr>
        <td><strong>${o.customer.fullName}</strong><br/><small>${o.customer.address}</small></td>
        <td>${o.customer.phone}<br/><small>${o.customer.email} (${o.customer.city})</small></td>
        <td>${o.items.map((i) => `${i.name} (x${i.quantity})`).join('<br/>')}</td>
        <td><strong>${o.totalAmount} DH</strong></td>
        <td>
          <select onchange="updateOrderStatus('${o._id}', this.value)" style="padding:5px; border-radius:4px;">
            ${['En attente', 'Confirmée', 'Expédiée', 'Livrée', 'Annulée']
              .map((st) => `<option value="${st}" ${o.status === st ? 'selected' : ''}>${st}</option>`)
              .join('')}
          </select>
        </td>
      </tr>
    `
      )
      .join('');
  } catch (err) {
    console.error('Erreur commandes:', err);
  }
}

async function updateOrderStatus(orderId, status) {
  try {
    await fetch(`${API_URL}/orders/${orderId}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
  } catch (err) {
    alert('Erreur mise à jour statut.');
  }
}

// ================= 4. GESTION CONTENUS CMS =================
async function loadCmsForm() {
  try {
    const res = await fetch(`${API_URL}/cms`);
    const cms = await res.json();

    document.getElementById('cms-siteName').value = cms.siteName || '';
    document.getElementById('cms-promoBanner').value = cms.promoBanner || '';
    document.getElementById('cms-heroTitle').value = cms.heroTitle || '';
    document.getElementById('cms-heroSubtitle').value = cms.heroSubtitle || '';
    document.getElementById('cms-aboutText').value = cms.aboutText || '';
    document.getElementById('cms-contactEmail').value = cms.contactEmail || '';
    document.getElementById('cms-contactPhone').value = cms.contactPhone || '';
  } catch (err) {
    console.error('Erreur chargement CMS:', err);
  }
}

async function handleSaveCms(e) {
  e.preventDefault();
  const updatedCms = {
    siteName: document.getElementById('cms-siteName').value,
    promoBanner: document.getElementById('cms-promoBanner').value,
    heroTitle: document.getElementById('cms-heroTitle').value,
    heroSubtitle: document.getElementById('cms-heroSubtitle').value,
    aboutText: document.getElementById('cms-aboutText').value,
    contactEmail: document.getElementById('cms-contactEmail').value,
    contactPhone: document.getElementById('cms-contactPhone').value,
  };

  try {
    const res = await fetch(`${API_URL}/cms`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedCms),
    });

    if (res.ok) {
      alert('Contenus du site mis à jour ! Actualisez la boutique pour voir les changements.');
    }
  } catch (err) {
    alert('Erreur sauvegarde CMS.');
  }
}