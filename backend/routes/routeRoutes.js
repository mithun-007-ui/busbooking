const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const {
  getAllRoutes,
  getRouteById,
  createRoute,
  updateRoute,
  deleteRoute,
} = require('../controllers/routeController');

const router = express.Router();

// Public route endpoints
router.get('/', getAllRoutes);
router.get('/:id', getRouteById);

// Protected route management endpoints
router.post('/', authMiddleware, createRoute);
router.put('/:id', authMiddleware, updateRoute);
router.delete('/:id', authMiddleware, deleteRoute);

module.exports = router;
