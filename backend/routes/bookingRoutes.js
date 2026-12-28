const express = require('express');
const authMiddleware = require('../middleware/authMiddleware'); // it check the user is logged in or not
const {
  createBooking,
  getMyBookings,
  getBookingById,
  cancelBooking,
} = require('../controllers/bookingController');

const router = express.Router();

// All booking routes require authentication
router.post('/', authMiddleware, createBooking);
router.get('/', authMiddleware, getMyBookings);
router.get('/:id', authMiddleware, getBookingById);
router.put('/:id/cancel', authMiddleware, cancelBooking);

module.exports = router;
