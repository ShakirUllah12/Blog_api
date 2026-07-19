const express = require('express');
const { body } = require('express-validator');
const {
  getPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
  getCategories,
} = require('../controllers/postController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Validation middleware for creating and updating posts
const postValidationRules = [
  body('title', 'Title is required').not().isEmpty(),
  body('content', 'Content is required').not().isEmpty(),
  body('category', 'Category is required').not().isEmpty(),
];

// GET /api/posts - Get all posts
router.get('/', getPosts);

// GET /api/posts/categories - Get distinct post categories
// (Must be defined before /:id)
router.get('/categories', getCategories);

// GET /api/posts/:id - Get a single post by ID
router.get('/:id', getPostById);

// POST /api/posts - Create a new post
router.post('/', protect, postValidationRules, createPost);

// PUT /api/posts/:id - Update a post by ID
router.put('/:id', protect, postValidationRules, updatePost);

// DELETE /api/posts/:id - Delete a post by ID
router.delete('/:id', protect, deletePost);

module.exports = router;
