const Category = require('../models/Category');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const slugify = require('../utils/slugify');
const { paginate, paginationMeta } = require('../utils/pagination');

const getCategories = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.isActive !== undefined) {
    filter.isActive = req.query.isActive === 'true';
  } else {
    filter.isActive = true;
  }

  const categories = await Category.find(filter)
    .populate('parent', 'name slug')
    .sort({ sortOrder: 1, name: 1 });

  return ApiResponse(res, 200, 'Categories retrieved', categories);
});

const getCategoryById = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id).populate('parent', 'name slug');
  if (!category) {
    throw new AppError('Category not found', 404);
  }
  return ApiResponse(res, 200, 'Category retrieved', { category });
});

const createCategory = asyncHandler(async (req, res) => {
  const data = { ...req.body };
  data.slug = slugify(data.name);

  if (req.file) {
    data.image = `/uploads/${req.file.filename}`;
  }

  const category = await Category.create(data);
  return ApiResponse(res, 201, 'Category created', { category });
});

const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    throw new AppError('Category not found', 404);
  }

  const data = { ...req.body };
  if (data.name && data.name !== category.name) {
    data.slug = slugify(data.name);
  }

  if (req.file) {
    data.image = `/uploads/${req.file.filename}`;
  }

  const updated = await Category.findByIdAndUpdate(req.params.id, data, {
    new: true,
    runValidators: true,
  });

  return ApiResponse(res, 200, 'Category updated', { category: updated });
});

const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    throw new AppError('Category not found', 404);
  }

  await category.deleteOne();
  return ApiResponse(res, 200, 'Category deleted');
});

const getAdminCategories = asyncHandler(async (req, res) => {
  const { page, limit, skip } = paginate(req.query.page, req.query.limit);
  const filter = {};

  if (req.query.search) {
    filter.name = { $regex: req.query.search, $options: 'i' };
  }

  const [categories, total] = await Promise.all([
    Category.find(filter).sort({ sortOrder: 1 }).skip(skip).limit(limit),
    Category.countDocuments(filter),
  ]);

  return ApiResponse(res, 200, 'Categories retrieved', categories, paginationMeta(total, page, limit));
});

module.exports = {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
  getAdminCategories,
};
