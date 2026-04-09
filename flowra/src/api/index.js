import api from './axiosInstance'

// Auth
export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  refresh: (data) => api.post('/auth/refresh', data),
  revoke: () => api.post('/auth/revoke'),
  changePassword: (data) => api.put('/auth/change-password', data),
}

// Products
export const productsApi = {
  getAll: (params) => api.get('/products', { params }),
  getBySlug: (slug) => api.get(`/products/slug/${slug}`),
  getById: (id) => api.get(`/products/${id}`),
  getFeatured: () => api.get('/products/featured'),
  create: (data) => api.post('/products', data),
  update: (id, data) => api.put(`/products/${id}`, data),
  delete: (id) => api.delete(`/products/${id}`),
  addVariant: (productId, data) => api.post(`/products/${productId}/variants`, data),
  updateVariant: (productId, variantId, data) => api.put(`/products/${productId}/variants/${variantId}`, data),
  deleteVariant: (productId, variantId) => api.delete(`/products/${productId}/variants/${variantId}`),
}

// Categories
export const categoriesApi = {
  getAll: () => api.get('/categories'),
  getById: (id) => api.get(`/categories/${id}`),
  create: (data) => api.post('/categories', data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  delete: (id) => api.delete(`/categories/${id}`),
}

// Cart
export const cartApi = {
  get: () => api.get('/cart'),
  addItem: (data) => api.post('/cart/items', data),
  updateItem: (itemId, quantity) => api.put(`/cart/items/${itemId}`, null, { params: { quantity } }),
  removeItem: (itemId) => api.delete(`/cart/items/${itemId}`),
  clear: () => api.delete('/cart'),
}

// Orders
// Orders
export const ordersApi = {
  getMyOrders: (page = 1, pageSize = 10) =>
    api.get('/orders/my', { params: { page, pageSize } }),

  getById: (id) =>
    api.get(`/orders/${id}`),

  create: (data) =>
    api.post('/orders', data),

  cancelOrder: (id) =>
    api.post(`/orders/${id}/cancel`),

  getAll: (page = 1, pageSize = 20) =>
    api.get('/orders', { params: { page, pageSize } }),

  updateStatus: (id, status) =>
    api.put(`/orders/${id}/status`, { status }),
}

// Coupons
export const couponsApi = {
  validate: (code, orderAmount) => api.post('/coupons/validate', { code, orderAmount }), // ✅ fixed: was GET
  getAll: () => api.get('/coupons'),
  create: (data) => api.post('/coupons', data),
  update: (id, data) => api.put(`/coupons/${id}`, data),
  delete: (id) => api.delete(`/coupons/${id}`),
}