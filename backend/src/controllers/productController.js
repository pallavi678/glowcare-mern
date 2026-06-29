const Product = require('../models/Product');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const slugify = require('../utils/slugify');
const { paginate, paginationMeta } = require('../utils/pagination');
const { generateSKU } = require('../utils/generateOrderNumber');

const buildProductFilter = (query) => {
  const filter = { isActive: true };
  const { category, brand, minPrice, maxPrice, skinType, search, featured, newArrival, bestSeller } = query;

  if (category) filter.category = category;
  if (brand) filter.brand = brand;
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = parseFloat(minPrice);
    if (maxPrice) filter.price.$lte = parseFloat(maxPrice);
  }
  if (skinType) filter.skinType = { $in: skinType.split(',') };
  if (featured === 'true') filter.isFeatured = true;
  if (newArrival === 'true') filter.isNewArrival = true;
  if (bestSeller === 'true') filter.isBestSeller = true;
  if (search) {
    filter.$text = { $search: search };
  }

  return filter;
};

const getSortOption = (sort) => {
  const sortOptions = {
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    newest: { createdAt: -1 },
    rating: { averageRating: -1 },
    popular: { soldCount: -1 },
    name: { name: 1 },
  };
  return sortOptions[sort] || { createdAt: -1 };
};

const getProducts = asyncHandler(async (req, res) => {
  const { page, limit, skip } = paginate(req.query.page, req.query.limit);
  const filter = buildProductFilter(req.query);
  const sort = getSortOption(req.query.sort);

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name slug')
      .populate('brand', 'name slug logo')
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Product.countDocuments(filter),
  ]);

  return ApiResponse(res, 200, 'Products retrieved', products, paginationMeta(total, page, limit));
});

const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id)
    .populate('category', 'name slug')
    .populate('brand', 'name slug logo website')
    .populate('reviews.user', 'firstName lastName avatar');

  if (!product) {
    throw new AppError('Product not found', 404);
  }

  return ApiResponse(res, 200, 'Product retrieved', { product });
});

const getProductBySlug = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug, isActive: true })
    .populate('category', 'name slug')
    .populate('brand', 'name slug logo website')
    .populate('reviews.user', 'firstName lastName avatar');

  if (!product) {
    throw new AppError('Product not found', 404);
  }

  return ApiResponse(res, 200, 'Product retrieved', { product });
});

const createProduct = asyncHandler(async (req, res) => {
  const data = { ...req.body, createdBy: req.user._id };
  data.slug = slugify(data.name);

  const existingSlug = await Product.findOne({ slug: data.slug });
  if (existingSlug) {
    data.slug = `${data.slug}-${Date.now()}`;
  }

  if (!data.sku) {
    data.sku = generateSKU();
  }

  if (req.files) {
    const images = req.files.map((file) => `/uploads/${file.filename}`);
    data.images = images;
    data.thumbnail = images[0];
  }

  if (data.ingredients && typeof data.ingredients === 'string') {
    data.ingredients = JSON.parse(data.ingredients);
  }
  if (data.skinType && typeof data.skinType === 'string') {
    data.skinType = JSON.parse(data.skinType);
  }
  if (data.benefits && typeof data.benefits === 'string') {
    data.benefits = JSON.parse(data.benefits);
  }
  if (data.tags && typeof data.tags === 'string') {
    data.tags = JSON.parse(data.tags);
  }

  const product = await Product.create(data);
  const populated = await Product.findById(product._id)
    .populate('category', 'name slug')
    .populate('brand', 'name slug');

  return ApiResponse(res, 201, 'Product created', { product: populated });
});

const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new AppError('Product not found', 404);
  }

  const data = { ...req.body };

  if (data.name && data.name !== product.name) {
    data.slug = slugify(data.name);
  }

  if (req.files && req.files.length > 0) {
    const newImages = req.files.map((file) => `/uploads/${file.filename}`);
    data.images = [...(product.images || []), ...newImages];
    if (!product.thumbnail) data.thumbnail = newImages[0];
  }

  if (data.ingredients && typeof data.ingredients === 'string') {
    data.ingredients = JSON.parse(data.ingredients);
  }
  if (data.skinType && typeof data.skinType === 'string') {
    data.skinType = JSON.parse(data.skinType);
  }
  if (data.benefits && typeof data.benefits === 'string') {
    data.benefits = JSON.parse(data.benefits);
  }
  if (data.tags && typeof data.tags === 'string') {
    data.tags = JSON.parse(data.tags);
  }

  const updated = await Product.findByIdAndUpdate(req.params.id, data, {
    new: true,
    runValidators: true,
  })
    .populate('category', 'name slug')
    .populate('brand', 'name slug');

  return ApiResponse(res, 200, 'Product updated', { product: updated });
});

const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new AppError('Product not found', 404);
  }

  await product.deleteOne();
  return ApiResponse(res, 200, 'Product deleted');
});

const getAdminProducts = asyncHandler(async (req, res) => {
  const { page, limit, skip } = paginate(req.query.page, req.query.limit);
  const filter = {};

  if (req.query.search) {
    filter.$or = [
      { name: { $regex: req.query.search, $options: 'i' } },
      { sku: { $regex: req.query.search, $options: 'i' } },
    ];
  }
  if (req.query.category) filter.category = req.query.category;
  if (req.query.brand) filter.brand = req.query.brand;
  if (req.query.isActive !== undefined) filter.isActive = req.query.isActive === 'true';

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name')
      .populate('brand', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Product.countDocuments(filter),
  ]);

  return ApiResponse(res, 200, 'Products retrieved', products, paginationMeta(total, page, limit));
});

const getLowStockProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({
    isActive: true,
    $expr: { $lte: ['$stock', '$lowStockThreshold'] },
  })
    .populate('category', 'name')
    .populate('brand', 'name')
    .sort({ stock: 1 })
    .limit(50);

  return ApiResponse(res, 200, 'Low stock products retrieved', products);
});

module.exports = {
  getProducts,
  getProductById,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct,
  getAdminProducts,
  getLowStockProducts,
};
