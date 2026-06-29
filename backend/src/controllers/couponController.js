const Coupon = require('../models/Coupon');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const { paginate, paginationMeta } = require('../utils/pagination');

const getCoupons = asyncHandler(async (req, res) => {
  const { page, limit, skip } = paginate(req.query.page, req.query.limit);
  const filter = {};

  if (req.query.isActive !== undefined) filter.isActive = req.query.isActive === 'true';
  if (req.query.search) filter.code = { $regex: req.query.search, $options: 'i' };

  const [coupons, total] = await Promise.all([
    Coupon.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Coupon.countDocuments(filter),
  ]);

  return ApiResponse(res, 200, 'Coupons retrieved', coupons, paginationMeta(total, page, limit));
});

const getCouponById = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) {
    throw new AppError('Coupon not found', 404);
  }
  return ApiResponse(res, 200, 'Coupon retrieved', { coupon });
});

const createCoupon = asyncHandler(async (req, res) => {
  const data = { ...req.body, createdBy: req.user._id };
  data.code = data.code.toUpperCase();

  const coupon = await Coupon.create(data);
  return ApiResponse(res, 201, 'Coupon created', { coupon });
});

const updateCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) {
    throw new AppError('Coupon not found', 404);
  }

  const data = { ...req.body };
  if (data.code) data.code = data.code.toUpperCase();

  const updated = await Coupon.findByIdAndUpdate(req.params.id, data, {
    new: true,
    runValidators: true,
  });

  return ApiResponse(res, 200, 'Coupon updated', { coupon: updated });
});

const deleteCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) {
    throw new AppError('Coupon not found', 404);
  }

  await coupon.deleteOne();
  return ApiResponse(res, 200, 'Coupon deleted');
});

module.exports = {
  getCoupons,
  getCouponById,
  createCoupon,
  updateCoupon,
  deleteCoupon,
};
