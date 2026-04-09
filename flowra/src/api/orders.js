// api/orders.js
import api from './axiosInstance'

export const ordersApi = {
  // User
  createOrder: (dto) =>
    api.post('/orders', dto),
  // dto = { couponCode? }

  getMyOrders: (page = 1, pageSize = 10) =>
    api.get('/orders/my', { params: { page, pageSize } }),

  getOrderById: (id) =>
    api.get(`/orders/${id}`),

  cancelOrder: (id) =>
    api.post(`/orders/${id}/cancel`),

  // Admin
  getAllOrders: (page = 1, pageSize = 20) =>
    api.get('/orders', { params: { page, pageSize } }),

  updateStatus: (id, status) =>
    api.put(`/orders/${id}/status`, { status }),
}