const express = require('express');
const { getAllStops } = require('../controllers/routeController');

const router = express.Router();

// GET /api/stops
router.get('/', getAllStops);

module.exports = router;
