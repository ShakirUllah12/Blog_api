const { validationResult } = require('express-validator');
const Post = require('../models/Post');

/**
 * @desc    Get all published posts
 * @route   GET /api/posts
 * @access  Public
 */
const getPosts = async (req, res, next) => {
  try {
    const query = { published: true };

    // keyword filter (case-insensitive title match)
    if (req.query.keyword) {
      query.title = { $regex: req.query.keyword, $options: 'i' };
    }

    // category filter
    if (req.query.category) {
      query.category = req.query.category;
    }

    // author filter
    if (req.query.author) {
      query.author = req.query.author;
    }

    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;

    // Sorting by "createdAt" or "views"
    let sortBy = '-createdAt';
    if (req.query.sort) {
      if (req.query.sort === 'views') {
        sortBy = '-views';
      } else if (req.query.sort === '-views') {
        sortBy = '-views';
      } else if (req.query.sort === 'createdAt') {
        sortBy = 'createdAt';
      } else if (req.query.sort === '-createdAt') {
        sortBy = '-createdAt';
      } else if (req.query.sort === 'createdAt' || req.query.sort === 'views') {
        sortBy = `-${req.query.sort}`;
      }
    }

    const total = await Post.countDocuments(query);
    const pages = Math.ceil(total / limit);

    const posts = await Post.find(query)
      .populate('author', 'name email')
      .sort(sortBy)
      .skip(startIndex)
      .limit(limit);

    res.status(200).json({
      success: true,
      count: posts.length,
      page,
      pages,
      data: posts,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get post by ID (increments views)
 * @route   GET /api/posts/:id
 * @access  Public
 */
const getPostById = async (req, res, next) => {
  try {
    const post = await Post.findByIdAndUpdate(
      req.params.id,
      { $inc: { views: 1 } },
      { new: true }
    ).populate('author', 'name email');

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found',
      });
    }

    res.status(200).json({
      success: true,
      data: post,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Create a new post
 * @route   POST /api/posts
 * @access  Private
 */
const createPost = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array().map((err) => err.msg).join(', '),
    });
  }

  try {
    // Set logged-in user as author
    req.body.author = req.user._id;

    const post = await Post.create(req.body);

    res.status(201).json({
      success: true,
      data: post,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Update an existing post
 * @route   PUT /api/posts/:id
 * @access  Private
 */
const updatePost = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array().map((err) => err.msg).join(', '),
    });
  }

  try {
    let post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found',
      });
    }

    // Check ownership or admin status
    if (
      post.author.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this post',
      });
    }

    // Explicitly update updatedAt to now
    req.body.updatedAt = Date.now();

    post = await Post.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('author', 'name email');

    res.status(200).json({
      success: true,
      data: post,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Delete a post
 * @route   DELETE /api/posts/:id
 * @access  Private
 */
const deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found',
      });
    }

    // Check ownership or admin status
    if (
      post.author.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this post',
      });
    }

    await post.deleteOne();

    res.status(200).json({
      success: true,
      data: {},
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get distinct category values
 * @route   GET /api/posts/categories
 * @access  Public
 */
const getCategories = async (req, res, next) => {
  try {
    const categories = await Post.distinct('category');
    res.status(200).json({
      success: true,
      data: categories,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
  getCategories,
};
