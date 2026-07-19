const express = require('express');
const { body } = require('express-validator');
const {
  getCommentsForPost,
  createComment,
  deleteComment,
} = require('../controllers/commentController');
const { protect } = require('../middleware/authMiddleware');

// Enable mergeParams to access params from parent route configurations
const router = express.Router({ mergeParams: true });

// Validation rules for adding a comment
const commentValidationRules = [
  body('text', 'Comment text is required').not().isEmpty(),
  body('text', 'Comment text cannot exceed 500 characters').isLength({
    max: 500,
  }),
];

// Routes mounted at /api/posts/:postId/comments
router.get('/', getCommentsForPost);
router.post('/', protect, commentValidationRules, createComment);

// Route mounted at /api/comments/:id
router.delete('/:id', protect, deleteComment);

module.exports = router;
