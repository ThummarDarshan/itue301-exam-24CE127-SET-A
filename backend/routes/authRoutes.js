const express = require('express');
const { register, login, getCurrentUser } = require('../controllers/authController');
const { authGuard } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', authGuard, getCurrentUser);

module.exports = router;
