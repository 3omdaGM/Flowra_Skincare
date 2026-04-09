import { create } from 'zustand'

const useCartStore = create((set, get) => ({
  items: [],
  subtotal: 0,
  discount: 0,
  couponCode: null,

  itemCount: () => get().items.reduce((sum, item) => sum + item.quantity, 0),

  setCart: (cart) => {
    set({
      items: cart.items || [],
      subtotal: cart.subtotal || 0,
    })
  },

  addItem: (item) => {
    const items = get().items
    const existing = items.find(
      (i) => i.productVariantId === item.productVariantId
    )
    if (existing) {
      set({
        items: items.map((i) =>
          i.productVariantId === item.productVariantId
            ? { ...i, quantity: i.quantity + item.quantity }
            : i
        ),
      })
    } else {
      set({ items: [...items, item] })
    }
  },

  updateItem: (itemId, quantity) => {
    set({
      items: get().items.map((i) =>
        i.id === itemId ? { ...i, quantity } : i
      ),
    })
  },

  removeItem: (itemId) => {
    set({ items: get().items.filter((i) => i.id !== itemId) })
  },

  applyCoupon: (code, discount) => {
    set({ couponCode: code, discount })
  },

  clearCart: () => {
    set({ items: [], subtotal: 0, discount: 0, couponCode: null })
  },
}))

export default useCartStore