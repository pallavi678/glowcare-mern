const Brand = require('../models/Brand');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const slugify = require('../utils/slugify');
const { paginate, paginationMeta } = require('../utils/pagination');

const getBrands = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.isActive !== undefined) {
    filter.isActive = req.query.isActive === 'true';
  } else {
    filter.isActive = true;
  }
  if (req.query.featured === 'true') filter.isFeatured = true;

  const brands = await Brand.find(filter).sort({ name: 1 });
  return ApiResponse(res, 200, 'Brands retrieved', brands);
});

const getBrandById = asyncHandler(async (req, res) => {
  const brand = await Brand.findById(req.params.id);
  if (!brand) {
    throw new AppError('Brand not found', 404);
  }
  return ApiResponse(res, 200, 'Brand retrieved', { brand });
});

const createBrand = asyncHandler(async (req, res) => {
  const data = { ...req.body };
  data.slug = slugify(data.name);

  if (req.file) {
    data.logo = `/uploads/${req.file.filename}`;
  }

  const brand = await Brand.create(data);
  return ApiResponse(res, 201, 'Brand created', { brand });
});

const updateBrand = asyncHandler(async (req, res) => {
  const brand = await Brand.findById(req.params.id);
  if (!brand) {
    throw new AppError('Brand not found', 404);
  }

  const data = { ...req.body };
  if (data.name && data.name !== brand.name) {
    data.slug = slugify(data.name);
  }

  if (req.file) {
    data.logo = `/uploads/${req.file.filename}`;
  }

  const updated = await Brand.findByIdAndUpdate(req.params.id, data, {
    new: true,
    runValidators: true,
  });

  return ApiResponse(res, 200, 'Brand updated', { brand: updated });
});

const deleteBrand = asyncHandler(async (req, res) => {
  const brand = await Brand.findById(req.params.id);
  if (!brand) {
    throw new AppError('Brand not found', 404);
  }

  await brand.deleteOne();
  return ApiResponse(res, 200, 'Brand deleted');
});

const getAdminBrands = asyncHandler(async (req, res) => {
  const { page, limit, skip } = paginate(req.query.page, req.query.limit);
  const filter = {};

  if (req.query.search) {
    filter.name = { $regex: req.query.search, $options: 'i' };
  }

  const [brands, total] = await Promise.all([
    Brand.find(filter).sort({ name: 1 }).skip(skip).limit(limit),
    Brand.countDocuments(filter),
  ]);

  return ApiResponse(res, 200, 'Brands retrieved', brands, paginationMeta(total, page, limit));
});

module.exports = {
  getBrands,
  getBrandById,
  createBrand,
  updateBrand,
  deleteBrand,
  getAdminBrands,
};
