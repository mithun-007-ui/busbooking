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


module.exports = router; // used to export router
