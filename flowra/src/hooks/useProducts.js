import { useEffect } from 'react'
import { productsApi } from '../api'
import useProductStore from '../store/productStore'

export function useProducts(params = {}) {
  const {
    products,
    pagination,
    filters,
    loading,
    error,
    setProducts,
    setLoading,
    setError,
  } = useProductStore()

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true)
      try {
        const res = await productsApi.getAll({
          pageNumber: pagination.pageNumber,
          pageSize: pagination.pageSize,
          search: filters.search || undefined,
          categoryId: filters.categoryId || undefined,
          minPrice: filters.minPrice || undefined,
          maxPrice: filters.maxPrice || undefined,
          sortBy: filters.sortBy || undefined,
          ...params,
        })
        setProducts(res.data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    fetchProducts()
  }, [
    pagination.pageNumber,
    filters.search,
    filters.categoryId,
    filters.minPrice,
    filters.maxPrice,
    filters.sortBy,
  ])

  return { products, pagination, loading, error }
}