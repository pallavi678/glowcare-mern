const express = require('express');
const productController = require('../controllers/productController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const upload = require('../config/multer');
const { productValidation } = require('../validators/productValidator');

const router = express.Router();

router.get('/', productController.getProducts);
router.get('/slug/:slug', productController.getProductBySlug);
router.get('/low-stock', protect, authorize('admin', 'super_admin'), productController.getLowStockProducts);
router.get('/admin', protect, authorize('admin', 'super_admin'), productController.getAdminProducts);
router.get('/:id', productController.getProductById);

router.post(
  '/',
  protect,
  authorize('admin', 'super_admin'),
  upload.array('images', 5),
  productValidation,
  validate,
  productController.createProduct
);

router.put(
  '/:id',
  protect,
  authorize('admin', 'super_admin'),
  upload.array('images', 5),
  productController.updateProduct
);

router.delete('/:id', protect, authorize('admin', 'super_admin'), productController.deleteProduct);

module.exports = router;
