const express = require('express');
const { getAllStops } = require('../controllers/routeController'); // it imports all stops

const router = express.Router();

router.get('/', getAllStops); // it used the get all stops

module.exports = router;
