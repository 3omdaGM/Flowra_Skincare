// hooks/useCart.js
import { useEffect, useCallback } from 'react'
import { cartApi } from '../api'
import useCartStore from '../store/cartStore'
import { getErrorMessage } from '../utils/helpers'

export function useCart() {
  const {
    items,
    subtotal,
    discount,
    couponCode,
    itemCount,
    setCart,
    applyCoupon,
    clearCart,
  } = useCartStore()

  const fetchCart = useCallback(async () => {
    try {
      const res = await cartApi.get()
      setCart(res.data)
    } catch (err) {
      console.error('Failed to fetch cart:', getErrorMessage(err))
    }
  }, [setCart])

  useEffect(() => {
    fetchCart()
  }, [fetchCart])

  const handleAddItem = useCallback(async (dto) => {
    try {
      const res = await cartApi.addItem(dto)
      setCart(res.data)
    } catch (err) {
      throw new Error(getErrorMessage(err))
    }
  }, [setCart])

  const handleUpdateItem = useCallback(async (cartItemId, quantity) => {
    try {
      const res = await cartApi.updateItem(cartItemId, quantity)
      setCart(res.data)
    } catch (err) {
      throw new Error(getErrorMessage(err))
    }
  }, [setCart])

  const handleRemoveItem = useCallback(async (cartItemId) => {
    try {
      const res = await cartApi.removeItem(cartItemId)
      setCart(res.data)
    } catch (err) {
      throw new Error(getErrorMessage(err))
    }
  }, [setCart])

  const handleClearCart = useCallback(async () => {
    try {
      await cartApi.clear()   // ← fixed: was cartApi.clearCart()
      clearCart()
    } catch (err) {
      throw new Error(getErrorMessage(err))
    }
  }, [clearCart])

  return {
    items,
    subtotal,
    discount,
    couponCode,
    itemCount: itemCount(),
    fetchCart,
    addItem: handleAddItem,
    updateItem: handleUpdateItem,
    removeItem: handleRemoveItem,
    clearCart: handleClearCart,
    applyCoupon,
  }
}