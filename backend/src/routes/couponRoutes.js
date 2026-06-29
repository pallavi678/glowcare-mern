const express = require('express');
const couponController = require('../controllers/couponController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { couponValidation } = require('../validators/orderValidator');

const router = express.Router();

router.use(protect);
router.use(authorize('admin', 'super_admin'));

router.get('/', couponController.getCoupons);
router.get('/:id', couponController.getCouponById);
router.post('/', couponValidation, validate, couponController.createCoupon);
router.put('/:id', couponController.updateCoupon);
router.delete('/:id', couponController.deleteCoupon);

module.exports = router;
