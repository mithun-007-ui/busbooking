const express = require('express');
// const authMiddleware = require('../middleware/authMiddleware');
const {
  getAllRoutes,
  getRouteById
} = require('../controllers/routeController');

const router = express.Router();

// Public route endpoints
router.get('/', getAllRoutes); // it used the get the all routes
router.get('/:id', getRouteById);
module.exports = router;
