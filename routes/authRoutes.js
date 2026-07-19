const express = require('express');
const { body } = require('express-validator');
const {
  registerUser,
  loginUser,
  getMe,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// @route   POST /api/auth/register
router.post(
  '/register',
  [
    body('name', 'Name is required').not().isEmpty(),
    body('email', 'Please include a valid email address').isEmail(),
    body('password', 'Password must be at least 6 characters long').isLength({
      min: 6,
    }),
  ],
  registerUser
);

// @route   POST /api/auth/login
router.post(
  '/login',
  [
    body('email', 'Please include a valid email address').isEmail(),
    body('password', 'Password must be at least 6 characters long').isLength({
      min: 6,
    }),
  ],
  loginUser
);

// @route   GET /api/auth/me
router.get('/me', protect, getMe);

module.exports = router;
