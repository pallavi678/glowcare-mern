const Wishlist = require('../models/Wishlist');
const Product = require('../models/Product');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

const getOrCreateWishlist = async (userId) => {
  let wishlist = await Wishlist.findOne({ user: userId }).populate({
    path: 'products',
    select: 'name price thumbnail slug comparePrice averageRating stock isActive',
  });

  if (!wishlist) {
    wishlist = await Wishlist.create({ user: userId, products: [] });
  }

  return wishlist;
};

const getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await getOrCreateWishlist(req.user._id);
  return ApiResponse(res, 200, 'Wishlist retrieved', { wishlist });
});

const addToWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.body;

  const product = await Product.findById(productId);
  if (!product) {
    throw new AppError('Product not found', 404);
  }

  const wishlist = await getOrCreateWishlist(req.user._id);

  if (wishlist.products.some((p) => p._id.toString() === productId)) {
    throw new AppError('Product already in wishlist', 400);
  }

  wishlist.products.push(productId);
  await wishlist.save();

  const populated = await Wishlist.findById(wishlist._id).populate({
    path: 'products',
    select: 'name price thumbnail slug comparePrice averageRating stock isActive',
  });

  return ApiResponse(res, 200, 'Added to wishlist', { wishlist: populated });
});

const removeFromWishlist = asyncHandler(async (req, res) => {
  const wishlist = await getOrCreateWishlist(req.user._id);

  wishlist.products = wishlist.products.filter((p) => p._id.toString() !== req.params.productId);
  await wishlist.save();

  const populated = await Wishlist.findById(wishlist._id).populate({
    path: 'products',
    select: 'name price thumbnail slug comparePrice averageRating stock isActive',
  });

  return ApiResponse(res, 200, 'Removed from wishlist', { wishlist: populated });
});

const clearWishlist = asyncHandler(async (req, res) => {
  const wishlist = await getOrCreateWishlist(req.user._id);
  wishlist.products = [];
  await wishlist.save();

  return ApiResponse(res, 200, 'Wishlist cleared', { wishlist });
});

module.exports = {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  clearWishlist,
};
