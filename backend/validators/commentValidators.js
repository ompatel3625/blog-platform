const { body } = require('express-validator');

const commentValidator = [
  body('content')
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage('Comment must be 1–1000 characters'),
  body('post_id').isInt({ min: 1 }).withMessage('Valid post ID required'),
];

const updateCommentValidator = [
  body('content')
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage('Comment must be 1–1000 characters'),
];

module.exports = { commentValidator, updateCommentValidator };
