const express = require('express');
const router = express.Router();
const SiteContent = require('../models/SiteContent');

// GET récupérer le contenu actuel du site (ou le créer par défaut)
router.get('/', async (req, res) => {
  try {
    let content = await SiteContent.findOne();
    if (!content) {
      content = await SiteContent.create({});
    }
    res.json(content);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT mettre à jour le contenu depuis le Back-office
router.put('/', async (req, res) => {
  try {
    let content = await SiteContent.findOne();
    if (!content) {
      content = await SiteContent.create(req.body);
    } else {
      content = await SiteContent.findByIdAndUpdate(content._id, req.body, { new: true });
    }
    res.json(content);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;