const { body } = require('express-validator');

const brandValidation = [
  body('name').trim().notEmpty().withMessage('Brand name is required').isLength({ max: 100 }),
  body('description').optional().trim().isLength({ max: 500 }),
  body('website').optional().trim().isURL().withMessage('Please provide a valid URL'),
  body('isActive').optional().isBoolean(),
  body('isFeatured').optional().isBoolean(),
];

module.exports = { brandValidation };
