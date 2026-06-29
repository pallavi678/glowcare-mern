const { body } = require('express-validator');

const categoryValidation = [
  body('name').trim().notEmpty().withMessage('Category name is required').isLength({ max: 100 }),
  body('description').optional().trim().isLength({ max: 500 }),
  body('parent').optional(),
  body('isActive').optional().isBoolean(),
  body('sortOrder').optional().isInt(),
];

module.exports = { categoryValidation };
