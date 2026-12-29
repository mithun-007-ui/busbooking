const express = require('express'); // used to crete the routes using express
const authMiddleware = require('../middleware/authMiddleware');
const {
  registerUser,
  loginUser,
  getCurrentUser,
  updateProfile,
} = require('../controllers/authController');

const router = express.Router(); // creating an router

// Public authentication routes
router.post('/register', registerUser);
router.post('/login', loginUser);

// Protected authentication routes
router.get('/me', authMiddleware, getCurrentUser);
router.put('/profile', authMiddleware, updateProfile);

module.exports = router;

// get - recive the info
// post - send the info 
// delete - delete the info
// put - update the info