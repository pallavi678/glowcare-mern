const express = require('express');
const brandController = require('../controllers/brandController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const upload = require('../config/multer');
const { brandValidation } = require('../validators/brandValidator');

const router = express.Router();

router.get('/', brandController.getBrands);
router.get('/admin', protect, authorize('admin', 'super_admin'), brandController.getAdminBrands);
router.get('/:id', brandController.getBrandById);

router.post(
  '/',
  protect,
  authorize('admin', 'super_admin'),
  upload.single('logo'),
  brandValidation,
  validate,
  brandController.createBrand
);

router.put(
  '/:id',
  protect,
  authorize('admin', 'super_admin'),
  upload.single('logo'),
  brandController.updateBrand
);

router.delete('/:id', protect, authorize('admin', 'super_admin'), brandController.deleteBrand);

module.exports = router;
