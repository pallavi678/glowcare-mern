const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId }).populate({
    path: 'items.product',
    select: 'name price thumbnail stock slug comparePrice',
  });

  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }

  return cart;
};

const getCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  return ApiResponse(res, 200, 'Cart retrieved', { cart });
});

const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body;

  const product = await Product.findById(productId);
  if (!product || !product.isActive) {
    throw new AppError('Product not found', 404);
  }

  if (product.stock < quantity) {
    throw new AppError('Insufficient stock', 400);
  }

  const cart = await getOrCreateCart(req.user._id);
  const existingItem = cart.items.find((item) => item.product._id.toString() === productId);

  if (existingItem) {
    const newQty = existingItem.quantity + quantity;
    if (product.stock < newQty) {
      throw new AppError('Insufficient stock', 400);
    }
    existingItem.quantity = newQty;
    existingItem.price = product.price;
  } else {
    cart.items.push({
      product: productId,
      quantity,
      price: product.price,
    });
  }

  await cart.save();
  const populated = await Cart.findById(cart._id).populate({
    path: 'items.product',
    select: 'name price thumbnail stock slug comparePrice',
  });

  return ApiResponse(res, 200, 'Item added to cart', { cart: populated });
});

const updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body;
  const cart = await getOrCreateCart(req.user._id);

  const item = cart.items.find((i) => i.product._id.toString() === req.params.productId);
  if (!item) {
    throw new AppError('Item not in cart', 404);
  }

  const product = await Product.findById(req.params.productId);
  if (product.stock < quantity) {
    throw new AppError('Insufficient stock', 400);
  }

  item.quantity = quantity;
  item.price = product.price;
  await cart.save();

  const populated = await Cart.findById(cart._id).populate({
    path: 'items.product',
    select: 'name price thumbnail stock slug comparePrice',
  });

  return ApiResponse(res, 200, 'Cart updated', { cart: populated });
});

const removeFromCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);

  cart.items = cart.items.filter((i) => i.product._id.toString() !== req.params.productId);
  await cart.save();

  const populated = await Cart.findById(cart._id).populate({
    path: 'items.product',
    select: 'name price thumbnail stock slug comparePrice',
  });

  return ApiResponse(res, 200, 'Item removed from cart', { cart: populated });
});

const clearCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.items = [];
  cart.couponCode = undefined;
  cart.couponDiscount = 0;
  await cart.save();

  return ApiResponse(res, 200, 'Cart cleared', { cart });
});

const applyCoupon = asyncHandler(async (req, res) => {
  const { code } = req.body;
  const cart = await getOrCreateCart(req.user._id);

  const coupon = await Coupon.findOne({
    code: code.toUpperCase(),
    isActive: true,
    startDate: { $lte: new Date() },
    endDate: { $gte: new Date() },
  });

  if (!coupon) {
    throw new AppError('Invalid or expired coupon', 400);
  }

  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
    throw new AppError('Coupon usage limit reached', 400);
  }

  const subtotal = cart.items.reduce((t, i) => t + i.price * i.quantity, 0);

  if (subtotal < coupon.minOrderAmount) {
    throw new AppError(`Minimum order amount is ₹${coupon.minOrderAmount}`, 400);
  }

  let discount = 0;
  if (coupon.discountType === 'percentage') {
    discount = (subtotal * coupon.discountValue) / 100;
    if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
  } else {
    discount = coupon.discountValue;
  }

  cart.couponCode = coupon.code;
  cart.couponDiscount = discount;
  await cart.save();

  const populated = await Cart.findById(cart._id).populate({
    path: 'items.product',
    select: 'name price thumbnail stock slug comparePrice',
  });

  return ApiResponse(res, 200, 'Coupon applied', { cart: populated, discount });
});

const removeCoupon = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.couponCode = undefined;
  cart.couponDiscount = 0;
  await cart.save();

  const populated = await Cart.findById(cart._id).populate({
    path: 'items.product',
    select: 'name price thumbnail stock slug comparePrice',
  });

  return ApiResponse(res, 200, 'Coupon removed', { cart: populated });
});

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
  applyCoupon,
  removeCoupon,
};
