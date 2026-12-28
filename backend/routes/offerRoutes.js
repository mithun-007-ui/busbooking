const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const {
  getAllOffers,
  createOffer,
  updateOffer,
  deleteOffer,
  validateOffer,
} = require('../controllers/offerController');

const router = express.Router();

// Public offer routes
router.get('/', getAllOffers);
router.post('/validate', validateOffer);

// Protected offer management routes
router.post('/', authMiddleware, createOffer);
router.put('/:id', authMiddleware, updateOffer);
router.delete('/:id', authMiddleware, deleteOffer);

module.exports = router;
