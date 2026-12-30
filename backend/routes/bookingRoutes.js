const express = require('express');
const authMiddleware = require('../middleware/authMiddleware'); // it check the user is logged in or not
const {
  createBooking,
  getMyBookings,
} = require('../controllers/bookingController');

const router = express.Router();

// All booking routes require authentication
router.post('/', authMiddleware, createBooking);
router.get('/', authMiddleware, getMyBookings);

module.exports = router;
