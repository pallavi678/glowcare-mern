const express = require('express');
const categoryController = require('../controllers/categoryController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const upload = require('../config/multer');
const { categoryValidation } = require('../validators/categoryValidator');

const router = express.Router();

router.get('/', categoryController.getCategories);
router.get('/admin', protect, authorize('admin', 'super_admin'), categoryController.getAdminCategories);
router.get('/:id', categoryController.getCategoryById);

router.post(
  '/',
  protect,
  authorize('admin', 'super_admin'),
  upload.single('image'),
  categoryValidation,
  validate,
  categoryController.createCategory
);

router.put(
  '/:id',
  protect,
  authorize('admin', 'super_admin'),
  upload.single('image'),
  categoryController.updateCategory
);

router.delete('/:id', protect, authorize('admin', 'super_admin'), categoryController.deleteCategory);

module.exports = router;
