const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const Category = require('../models/Category');
const Brand = require('../models/Brand');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

const getDashboardStats = asyncHandler(async (req, res) => {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

  const [
    totalOrders,
    totalRevenue,
    totalProducts,
    totalUsers,
    monthlyOrders,
    monthlyRevenue,
    lastMonthRevenue,
    pendingOrders,
    lowStockCount,
  ] = await Promise.all([
    Order.countDocuments(),
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'cancelled' } } },
      { $group: { _id: null, total: { $sum: '$total' } } },
    ]),
    Product.countDocuments({ isActive: true }),
    User.countDocuments({ role: 'customer' }),
    Order.countDocuments({ createdAt: { $gte: startOfMonth } }),
    Order.aggregate([
      { $match: { createdAt: { $gte: startOfMonth }, orderStatus: { $ne: 'cancelled' } } },
      { $group: { _id: null, total: { $sum: '$total' } } },
    ]),
    Order.aggregate([
      { $match: { createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth }, orderStatus: { $ne: 'cancelled' } } },
      { $group: { _id: null, total: { $sum: '$total' } } },
    ]),
    Order.countDocuments({ orderStatus: 'pending' }),
    Product.countDocuments({
      isActive: true,
      $expr: { $lte: ['$stock', '$lowStockThreshold'] },
    }),
  ]);

  const revenue = totalRevenue[0]?.total || 0;
  const monthRevenue = monthlyRevenue[0]?.total || 0;
  const prevMonthRevenue = lastMonthRevenue[0]?.total || 0;
  const revenueGrowth = prevMonthRevenue > 0
    ? ((monthRevenue - prevMonthRevenue) / prevMonthRevenue) * 100
    : 0;

  return ApiResponse(res, 200, 'Dashboard stats retrieved', {
    totalOrders,
    totalRevenue: revenue,
    totalProducts,
    totalUsers,
    monthlyOrders,
    monthlyRevenue: monthRevenue,
    revenueGrowth: Math.round(revenueGrowth),
    pendingOrders,
    lowStockCount,
  });
});

const getRevenueChart = asyncHandler(async (req, res) => {
  const days = parseInt(req.query.days, 10) || 30;
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const revenueData = await Order.aggregate([
    {
      $match: {
        createdAt: { $gte: startDate },
        orderStatus: { $ne: 'cancelled' },
      },
    },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        revenue: { $sum: '$total' },
        orders: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  return ApiResponse(res, 200, 'Revenue chart data retrieved', revenueData);
});

const getTopProducts = asyncHandler(async (req, res) => {
  const topProducts = await Product.find({ isActive: true })
    .sort({ soldCount: -1 })
    .limit(10)
    .select('name thumbnail soldCount price averageRating');

  return ApiResponse(res, 200, 'Top products retrieved', topProducts);
});

const getRecentOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find()
    .populate('user', 'firstName lastName email')
    .sort({ createdAt: -1 })
    .limit(10);

  return ApiResponse(res, 200, 'Recent orders retrieved', orders);
});

const getOrderStatusBreakdown = asyncHandler(async (req, res) => {
  const breakdown = await Order.aggregate([
    { $group: { _id: '$orderStatus', count: { $sum: 1 } } },
  ]);

  return ApiResponse(res, 200, 'Order status breakdown retrieved', breakdown);
});

const getCategoryDistribution = asyncHandler(async (req, res) => {
  const distribution = await Product.aggregate([
    { $match: { isActive: true } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
    {
      $lookup: {
        from: 'categories',
        localField: '_id',
        foreignField: '_id',
        as: 'category',
      },
    },
    { $unwind: '$category' },
    { $project: { name: '$category.name', count: 1 } },
    { $sort: { count: -1 } },
  ]);

  return ApiResponse(res, 200, 'Category distribution retrieved', distribution);
});

module.exports = {
  getDashboardStats,
  getRevenueChart,
  getTopProducts,
  getRecentOrders,
  getOrderStatusBreakdown,
  getCategoryDistribution,
};
