const { body } = require('express-validator');

const productValidation = [
  body('name').trim().notEmpty().withMessage('Product name is required').isLength({ max: 200 }),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('comparePrice').optional().isFloat({ min: 0 }),
  body('category').notEmpty().withMessage('Category is required'),
  body('brand').notEmpty().withMessage('Brand is required'),
  body('stock').isInt({ min: 0 }).withMessage('Stock must be a non-negative integer'),
  body('sku').optional().trim(),
  body('shortDescription').optional().trim().isLength({ max: 500 }),
  body('ingredients').optional().isArray(),
  body('skinType').optional().isArray(),
  body('benefits').optional().isArray(),
  body('howToUse').optional().trim(),
  body('weight').optional().trim(),
  body('volume').optional().trim(),
  body('tags').optional().isArray(),
  body('isActive').optional().isBoolean(),
  body('isFeatured').optional().isBoolean(),
  body('isNewArrival').optional().isBoolean(),
  body('isBestSeller').optional().isBoolean(),
  body('lowStockThreshold').optional().isInt({ min: 0 }),
];

module.exports = { productValidation };
