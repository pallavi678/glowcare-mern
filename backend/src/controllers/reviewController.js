const Product = require('../models/Product');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

const addReview = asyncHandler(async (req, res) => {
  const { rating, title, comment } = req.body;
  const product = await Product.findById(req.params.productId);

  if (!product) {
    throw new AppError('Product not found', 404);
  }

  const existingReview = product.reviews.find(
    (r) => r.user.toString() === req.user._id.toString()
  );

  if (existingReview) {
    throw new AppError('You have already reviewed this product', 400);
  }

  product.reviews.push({
    user: req.user._id,
    rating,
    title,
    comment,
  });

  const approvedReviews = product.reviews.filter((r) => r.isApproved);
  product.reviewCount = approvedReviews.length;
  product.averageRating =
    approvedReviews.length > 0
      ? approvedReviews.reduce((sum, r) => sum + r.rating, 0) / approvedReviews.length
      : 0;

  await product.save();

  const updated = await Product.findById(product._id)
    .populate('reviews.user', 'firstName lastName avatar');

  return ApiResponse(res, 201, 'Review added', { product: updated });
});

const updateReview = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.productId);
  if (!product) {
    throw new AppError('Product not found', 404);
  }

  const review = product.reviews.find((r) => r._id.toString() === req.params.reviewId);
  if (!review) {
    throw new AppError('Review not found', 404);
  }

  if (review.user.toString() !== req.user._id.toString()) {
    throw new AppError('Access denied', 403);
  }

  Object.assign(review, req.body);
  await product.save();

  const approvedReviews = product.reviews.filter((r) => r.isApproved);
  product.reviewCount = approvedReviews.length;
  product.averageRating =
    approvedReviews.length > 0
      ? approvedReviews.reduce((sum, r) => sum + r.rating, 0) / approvedReviews.length
      : 0;
  await product.save();

  return ApiResponse(res, 200, 'Review updated');
});

const deleteReview = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.productId);
  if (!product) {
    throw new AppError('Product not found', 404);
  }

  const review = product.reviews.id(req.params.reviewId);
  if (!review) {
    throw new AppError('Review not found', 404);
  }

  if (review.user.toString() !== req.user._id.toString() && !['admin', 'super_admin'].includes(req.user.role)) {
    throw new AppError('Access denied', 403);
  }

  review.deleteOne();
  await product.save();

  const approvedReviews = product.reviews.filter((r) => r.isApproved);
  product.reviewCount = approvedReviews.length;
  product.averageRating =
    approvedReviews.length > 0
      ? approvedReviews.reduce((sum, r) => sum + r.rating, 0) / approvedReviews.length
      : 0;
  await product.save();

  return ApiResponse(res, 200, 'Review deleted');
});

const getProductReviews = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.productId)
    .populate('reviews.user', 'firstName lastName avatar');

  if (!product) {
    throw new AppError('Product not found', 404);
  }

  const reviews = product.reviews.filter((r) => r.isApproved);
  return ApiResponse(res, 200, 'Reviews retrieved', reviews);
});

module.exports = {
  addReview,
  updateReview,
  deleteReview,
  getProductReviews,
};
