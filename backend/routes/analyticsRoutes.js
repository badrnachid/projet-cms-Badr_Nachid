const express = require('express');
const router = express.Router();
const Analytics = require('../models/Analytics');
const Order = require('../models/Order');
const Product = require('../models/Product');

// POST enregistrer une visite (appelé depuis le storefront)
router.post('/visit', async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0]; // "YYYY-MM-DD"
    const isNewSession = req.body.isNewSession === true;

    const update = { $inc: { pageViews: 1 } };
    if (isNewSession) {
      update.$inc.visitors = 1;
    }

    const record = await Analytics.findOneAndUpdate({ date: today }, update, {
      upsert: true,
      new: true,
    });
    res.json(record);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET toutes les statistiques KPI pour le Dashboard Admin
router.get('/dashboard', async (req, res) => {
  try {
    const orders = await Order.find({ status: { $ne: 'Annulée' } });
    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((acc, order) => acc + order.totalAmount, 0);

    // Clients uniques (par email)
    const uniqueCustomers = new Set(orders.map((o) => o.customer.email.toLowerCase())).size;

    // Trafic (visiteurs & pages vues)
    const trafficHistory = await Analytics.find().sort({ date: 1 }).limit(14);
    const totalVisitors = trafficHistory.reduce((acc, day) => acc + day.visitors, 0);
    const totalPageViews = trafficHistory.reduce((acc, day) => acc + day.pageViews, 0);

    // Top 5 produits les plus consultés
    const topProducts = await Product.find()
      .sort({ views: -1 })
      .limit(5)
      .select('name views price stock category');

    // Produits en rupture ou stock faible
    const lowStockProducts = await Product.find({ stock: { $lte: 5 } }).select('name stock');

    // Chiffre d'affaires par jour (pour graphique)
    const salesByDateMap = {};
    orders.forEach((order) => {
      const dateStr = new Date(order.createdAt).toISOString().split('T')[0];
      salesByDateMap[dateStr] = (salesByDateMap[dateStr] || 0) + order.totalAmount;
    });
    const salesChart = Object.keys(salesByDateMap)
      .sort()
      .map((date) => ({ date, revenue: salesByDateMap[date] }));

    res.json({
      kpis: {
        totalRevenue,
        totalOrders,
        uniqueCustomers,
        totalVisitors,
        totalPageViews,
      },
      topProducts,
      lowStockProducts,
      trafficHistory,
      salesChart,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;