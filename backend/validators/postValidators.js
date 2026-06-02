const { body } = require('express-validator');

const createPostValidator = [
  body('title')
    .trim()
    .isLength({ min: 5, max: 255 })
    .withMessage('Title must be 5–255 characters'),
  body('content').notEmpty().withMessage('Content is required'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description max 500 characters'),
  body('status')
    .optional()
    .isIn(['draft', 'published'])
    .withMessage('Status must be draft or published'),
  body('category_id').optional({ nullable: true }).isInt({ min: 1 }).withMessage('Invalid category'),
  body('tags').optional().isArray().withMessage('Tags must be an array'),
];

const updatePostValidator = [
  body('title').optional().trim().isLength({ min: 5, max: 255 }),
  body('content').optional().notEmpty().withMessage('Content cannot be empty'),
  body('description').optional().trim().isLength({ max: 500 }),
  body('status').optional().isIn(['draft', 'published']),
  body('category_id').optional({ nullable: true }).isInt({ min: 1 }),
  body('tags').optional().isArray(),
];

module.exports = { createPostValidator, updatePostValidator };
