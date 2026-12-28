const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const {
  createComplaint,
  getComplaints,
  getComplaintById,
  updateComplaint,
  deleteComplaint,
} = require('../controllers/complaintController');

const router = express.Router();

router.post('/', authMiddleware, createComplaint);
router.get('/', authMiddleware, getComplaints);
router.get('/:id', authMiddleware, getComplaintById);
router.put('/:id', authMiddleware, updateComplaint);
router.delete('/:id', authMiddleware, deleteComplaint);

module.exports = router;
