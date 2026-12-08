const express = require('express');
const { getHubs, updateHubStatus } = require('../controllers/hubController');
const { authGuard, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', getHubs);
router.patch('/:id', authGuard, authorize('agent', 'admin'), updateHubStatus);

module.exports = router;
