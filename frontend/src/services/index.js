import api from './api';

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (data) => api.post('/auth/reset-password', data),
  refreshToken: (refreshToken) => api.post('/auth/refresh-token', { refreshToken }),
};

export const userAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
  changePassword: (data) => api.put('/users/change-password', data),
  addAddress: (data) => api.post('/users/addresses', data),
  updateAddress: (id, data) => api.put(`/users/addresses/${id}`, data),
  deleteAddress: (id) => api.delete(`/users/addresses/${id}`),
  getAllUsers: (params) => api.get('/users', { params }),
  getUserById: (id) => api.get(`/users/${id}`),
  updateUser: (id, data) => api.put(`/users/${id}`, data),
  deleteUser: (id) => api.delete(`/users/${id}`),
};

export const productAPI = {
  getProducts: (params) => api.get('/products', { params }),
  getProductById: (id) => api.get(`/products/${id}`),
  getProductBySlug: (slug) => api.get(`/products/slug/${slug}`),
  getAdminProducts: (params) => api.get('/products/admin', { params }),
  getLowStock: () => api.get('/products/low-stock'),
  createProduct: (data) =>
    api.post('/products', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  updateProduct: (id, data) =>
    api.put(`/products/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  deleteProduct: (id) => api.delete(`/products/${id}`),
};

export const categoryAPI = {
  getCategories: (params) => api.get('/categories', { params }),
  getAdminCategories: (params) => api.get('/categories/admin', { params }),
  getCategoryById: (id) => api.get(`/categories/${id}`),
  createCategory: (data) =>
    api.post('/categories', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  updateCategory: (id, data) =>
    api.put(`/categories/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  deleteCategory: (id) => api.delete(`/categories/${id}`),
};

export const brandAPI = {
  getBrands: (params) => api.get('/brands', { params }),
  getAdminBrands: (params) => api.get('/brands/admin', { params }),
  getBrandById: (id) => api.get(`/brands/${id}`),
  createBrand: (data) =>
    api.post('/brands', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  updateBrand: (id, data) =>
    api.put(`/brands/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  deleteBrand: (id) => api.delete(`/brands/${id}`),
};

export const cartAPI = {
  getCart: () => api.get('/cart'),
  addItem: (productId, quantity) => api.post('/cart/items', { productId, quantity }),
  updateItem: (productId, quantity) => api.put(`/cart/items/${productId}`, { quantity }),
  removeItem: (productId) => api.delete(`/cart/items/${productId}`),
  clearCart: () => api.delete('/cart'),
  applyCoupon: (code) => api.post('/cart/coupon', { code }),
  removeCoupon: () => api.delete('/cart/coupon'),
};

export const wishlistAPI = {
  getWishlist: () => api.get('/wishlist'),
  addItem: (productId) => api.post('/wishlist', { productId }),
  removeItem: (productId) => api.delete(`/wishlist/${productId}`),
  clearWishlist: () => api.delete('/wishlist'),
};

export const orderAPI = {
  createOrder: (data) => api.post('/orders', data),
  getMyOrders: (params) => api.get('/orders/my-orders', { params }),
  getOrderById: (id) => api.get(`/orders/${id}`),
  getAllOrders: (params) => api.get('/orders/admin', { params }),
  updateOrderStatus: (id, data) => api.put(`/orders/${id}/status`, data),
  cancelOrder: (id, reason) => api.put(`/orders/${id}/cancel`, { reason }),
};

export const reviewAPI = {
  getProductReviews: (productId) => api.get(`/reviews/product/${productId}`),
  addReview: (productId, data) => api.post(`/reviews/product/${productId}`, data),
  updateReview: (productId, reviewId, data) => api.put(`/reviews/product/${productId}/${reviewId}`, data),
  deleteReview: (productId, reviewId) => api.delete(`/reviews/product/${productId}/${reviewId}`),
};

export const couponAPI = {
  getCoupons: (params) => api.get('/coupons', { params }),
  getCouponById: (id) => api.get(`/coupons/${id}`),
  createCoupon: (data) => api.post('/coupons', data),
  updateCoupon: (id, data) => api.put(`/coupons/${id}`, data),
  deleteCoupon: (id) => api.delete(`/coupons/${id}`),
};

export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats'),
  getRevenueChart: (days) => api.get('/dashboard/revenue-chart', { params: { days } }),
  getTopProducts: () => api.get('/dashboard/top-products'),
  getRecentOrders: () => api.get('/dashboard/recent-orders'),
  getOrderStatus: () => api.get('/dashboard/order-status'),
  getCategoryDistribution: () => api.get('/dashboard/category-distribution'),
};
