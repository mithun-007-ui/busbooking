const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const {
  getAllOffers,

  validateOffer,
} = require('../controllers/offerController');

const router = express.Router();

router.get('/', getAllOffers);
router.post('/validate', validateOffer);


module.exports = router;
