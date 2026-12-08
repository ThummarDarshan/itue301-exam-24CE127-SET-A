const express = require('express');
const {
  bookParcel,
  getMyParcels,
  getAllParcels,
  cancelParcel,
  updateParcelStatus,
} = require('../controllers/parcelController');
const { authGuard, authorize } = require('../middleware/authMiddleware');
const validateParcel = require('../middleware/validateParcel');

const router = express.Router();

// Customer routes
router.post('/', authGuard, authorize('customer', 'admin'), validateParcel, bookParcel);
router.get('/my', authGuard, authorize('customer', 'admin'), getMyParcels);
router.patch('/:id/cancel', authGuard, authorize('customer', 'admin'), cancelParcel);

// Agent & Admin routes
router.get('/', authGuard, authorize('agent', 'admin'), getAllParcels);
router.patch('/:id/status', authGuard, authorize('agent', 'admin'), updateParcelStatus);

module.exports = router;
