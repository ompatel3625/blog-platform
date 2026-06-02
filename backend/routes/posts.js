const express = require('express');
const router = express.Router();
const { getPosts, getPost, createPost, updatePost, deletePost, searchPosts, getCategories, getMyPosts } = require('../controllers/postController');
const { authenticate, optionalAuth } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const upload = require('../middleware/upload');
const { createPostValidator, updatePostValidator } = require('../validators/postValidators');

router.get('/search', searchPosts);
router.get('/categories', getCategories);
router.get('/my-posts', authenticate, getMyPosts);
router.get('/', optionalAuth, getPosts);
router.get('/:id', optionalAuth, getPost);
router.post('/', authenticate, upload.single('featured_image'), createPostValidator, validate, createPost);
router.put('/:id', authenticate, upload.single('featured_image'), updatePostValidator, validate, updatePost);
router.delete('/:id', authenticate, deletePost);

module.exports = router;
