// hooks/useOrders.js
import { useCallback } from 'react'
import { ordersApi } from '../api'
import useOrderStore from '../store/orderStore'
import { getErrorMessage } from '../utils/helpers'

export function useOrders() {
  const {
    orders,
    currentOrder,
    loading,
    error,
    setOrders,
    setCurrentOrder,
    updateOrderStatus,
    setLoading,
    setError,
  } = useOrderStore()

  const fetchMyOrders = useCallback(async (page = 1, pageSize = 10) => {
    setLoading(true)
    setError(null)
    try {
      const res = await ordersApi.getMyOrders(page, pageSize)
      setOrders(res.data)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchOrderById = useCallback(async (id) => {
    setLoading(true)
    setError(null)
    try {
      const res = await ordersApi.getOrderById(id)
      setCurrentOrder(res.data)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  const createOrder = useCallback(async (dto) => {
    setLoading(true)
    setError(null)
    try {
      const res = await ordersApi.createOrder(dto)
      setCurrentOrder(res.data)
      return res.data
    } catch (err) {
      const msg = getErrorMessage(err)
      setError(msg)
      throw new Error(msg)
    } finally {
      setLoading(false)
    }
  }, [])

  const cancelOrder = useCallback(async (id) => {
    try {
      await ordersApi.cancelOrder(id)
      await fetchMyOrders()
    } catch (err) {
      throw new Error(getErrorMessage(err))
    }
  }, [])

  // Admin only
  const fetchAllOrders = useCallback(async (page = 1, pageSize = 20) => {
    setLoading(true)
    setError(null)
    try {
      const res = await ordersApi.getAllOrders(page, pageSize)
      setOrders(res.data)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  const changeOrderStatus = useCallback(async (id, status) => {
    try {
      await ordersApi.updateStatus(id, status)
      updateOrderStatus(id, status)
    } catch (err) {
      throw new Error(getErrorMessage(err))
    }
  }, [])

  return {
    orders,
    currentOrder,
    loading,
    error,
    fetchMyOrders,
    fetchOrderById,
    createOrder,
    cancelOrder,
    fetchAllOrders,       // admin
    changeOrderStatus,    // admin
  }
}