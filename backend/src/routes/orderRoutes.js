const express = require('express');
const orderController = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { orderValidation } = require('../validators/orderValidator');

const router = express.Router();

router.use(protect);

router.post('/', orderValidation, validate, orderController.createOrder);
router.get('/my-orders', orderController.getMyOrders);
router.get('/admin', authorize('admin', 'super_admin'), orderController.getAllOrders);
router.get('/:id', orderController.getOrderById);
router.put('/:id/status', authorize('admin', 'super_admin'), orderController.updateOrderStatus);
router.put('/:id/cancel', orderController.cancelOrder);

module.exports = router;
