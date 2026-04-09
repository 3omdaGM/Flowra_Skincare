// api/cart.js
import api from './axiosInstance'

export const cartApi = {
  getCart: () =>
    api.get('/cart'),

  addItem: (dto) =>
    api.post('/cart/items', dto),
  // dto = { productVariantId, quantity }

  updateItem: (cartItemId, quantity) =>
    api.put(`/cart/items/${cartItemId}`, null, { params: { quantity } }),
  // quantity as query param: ?quantity=

  removeItem: (cartItemId) =>
    api.delete(`/cart/items/${cartItemId}`),

  clearCart: () =>
    api.delete('/cart'),
}