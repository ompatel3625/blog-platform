const express = require('express');
const router = express.Router();
const { getComments, addComment, updateComment, deleteComment } = require('../controllers/commentController');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { commentValidator, updateCommentValidator } = require('../validators/commentValidators');

router.get('/', getComments);
router.post('/', authenticate, commentValidator, validate, addComment);
router.put('/:id', authenticate, updateCommentValidator, validate, updateComment);
router.delete('/:id', authenticate, deleteComment);

module.exports = router;
