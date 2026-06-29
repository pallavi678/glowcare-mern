const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const { paginate, paginationMeta } = require('../utils/pagination');
const { generateOrderNumber } = require('../utils/generateOrderNumber');

const createOrder = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');

  if (!cart || cart.items.length === 0) {
    throw new AppError('Cart is empty', 400);
  }

  const orderItems = [];
  let subtotal = 0;

  for (const item of cart.items) {
    const product = item.product;
    if (!product || !product.isActive) {
      throw new AppError(`Product ${product?.name || 'Unknown'} is no longer available`, 400);
    }
    if (product.stock < item.quantity) {
      throw new AppError(`Insufficient stock for ${product.name}`, 400);
    }

    orderItems.push({
      product: product._id,
      name: product.name,
      image: product.thumbnail,
      price: item.price,
      quantity: item.quantity,
      sku: product.sku,
    });

    subtotal += item.price * item.quantity;

    product.stock -= item.quantity;
    product.soldCount += item.quantity;
    await product.save();
  }

  const discount = cart.couponDiscount || 0;
  const shippingCost = subtotal > 999 ? 0 : 99;
  const tax = Math.round((subtotal - discount) * 0.18);
  const total = subtotal - discount + shippingCost + tax;

  if (cart.couponCode) {
    await Coupon.findOneAndUpdate({ code: cart.couponCode }, { $inc: { usedCount: 1 } });
  }

  const order = await Order.create({
    orderNumber: generateOrderNumber(),
    user: req.user._id,
    items: orderItems,
    shippingAddress: req.body.shippingAddress,
    paymentMethod: req.body.paymentMethod || 'cod',
    subtotal,
    discount,
    shippingCost,
    tax,
    total,
    couponCode: cart.couponCode,
    notes: req.body.notes,
    statusHistory: [{ status: 'pending', note: 'Order placed' }],
  });

  cart.items = [];
  cart.couponCode = undefined;
  cart.couponDiscount = 0;
  await cart.save();

  const populated = await Order.findById(order._id)
    .populate('user', 'firstName lastName email')
    .populate('items.product', 'name thumbnail');

  return ApiResponse(res, 201, 'Order created successfully', { order: populated });
});

const getMyOrders = asyncHandler(async (req, res) => {
  const { page, limit, skip } = paginate(req.query.page, req.query.limit);

  const [orders, total] = await Promise.all([
    Order.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Order.countDocuments({ user: req.user._id }),
  ]);

  return ApiResponse(res, 200, 'Orders retrieved', orders, paginationMeta(total, page, limit));
});

const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('user', 'firstName lastName email phone')
    .populate('items.product', 'name thumbnail slug');

  if (!order) {
    throw new AppError('Order not found', 404);
  }

  if (order.user._id.toString() !== req.user._id.toString() && !['admin', 'super_admin'].includes(req.user.role)) {
    throw new AppError('Access denied', 403);
  }

  return ApiResponse(res, 200, 'Order retrieved', { order });
});

const getAllOrders = asyncHandler(async (req, res) => {
  const { page, limit, skip } = paginate(req.query.page, req.query.limit);
  const filter = {};

  if (req.query.status) filter.orderStatus = req.query.status;
  if (req.query.paymentStatus) filter.paymentStatus = req.query.paymentStatus;
  if (req.query.search) {
    filter.$or = [
      { orderNumber: { $regex: req.query.search, $options: 'i' } },
    ];
  }

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate('user', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Order.countDocuments(filter),
  ]);

  return ApiResponse(res, 200, 'Orders retrieved', orders, paginationMeta(total, page, limit));
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const { orderStatus, trackingNumber, note } = req.body;

  const order = await Order.findById(req.params.id);
  if (!order) {
    throw new AppError('Order not found', 404);
  }

  order.orderStatus = orderStatus;
  if (trackingNumber) order.trackingNumber = trackingNumber;
  if (orderStatus === 'delivered') order.deliveredAt = new Date();
  if (orderStatus === 'cancelled') order.cancelledAt = new Date();

  order.statusHistory.push({ status: orderStatus, note });

  await order.save();

  const populated = await Order.findById(order._id)
    .populate('user', 'firstName lastName email');

  return ApiResponse(res, 200, 'Order updated', { order: populated });
});

const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    throw new AppError('Order not found', 404);
  }

  if (order.user.toString() !== req.user._id.toString()) {
    throw new AppError('Access denied', 403);
  }

  if (!['pending', 'confirmed'].includes(order.orderStatus)) {
    throw new AppError('Order cannot be cancelled at this stage', 400);
  }

  for (const item of order.items) {
    await Product.findByIdAndUpdate(item.product, {
      $inc: { stock: item.quantity, soldCount: -item.quantity },
    });
  }

  order.orderStatus = 'cancelled';
  order.cancelledAt = new Date();
  order.cancelReason = req.body.reason;
  order.statusHistory.push({ status: 'cancelled', note: req.body.reason || 'Cancelled by customer' });

  await order.save();

  return ApiResponse(res, 200, 'Order cancelled', { order });
});

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
  cancelOrder,
};
