const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const {
  getAllBuses,
  getBusById,
  createBus,
  updateBus,
  deleteBus,
} = require('../controllers/busController');

const router = express.Router();

// Public bus routes
router.get('/', getAllBuses);
router.get('/:id', getBusById);

// Protected bus management routes
router.post('/', authMiddleware, createBus);
router.put('/:id', authMiddleware, updateBus);
router.delete('/:id', authMiddleware, deleteBus);

module.exports = router;
