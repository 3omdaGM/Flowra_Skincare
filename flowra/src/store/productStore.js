import { create } from 'zustand'

const useProductStore = create((set) => ({
  products: [],
  featuredProducts: [],
  currentProduct: null,
  pagination: {
    totalCount: 0,
    pageNumber: 1,
    pageSize: 12,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  },
  filters: {
    search: '',
    categoryId: null,
    minPrice: null,
    maxPrice: null,
    sortBy: 'newest',
  },
  loading: false,
  error: null,

  setProducts: (data) => {
    set({
      products: data.items || [],
      pagination: {
        totalCount: data.totalCount,
        pageNumber: data.pageNumber,
        pageSize: data.pageSize,
        totalPages: data.totalPages,
        hasNextPage: data.hasNextPage,
        hasPreviousPage: data.hasPreviousPage,
      },
    })
  },

  setFeaturedProducts: (products) => set({ featuredProducts: products }),

  setCurrentProduct: (product) => set({ currentProduct: product }),

  setFilters: (filters) =>
    set((state) => ({ filters: { ...state.filters, ...filters } })),

  resetFilters: () =>
    set({
      filters: {
        search: '',
        categoryId: null,
        minPrice: null,
        maxPrice: null,
        sortBy: 'newest',
      },
    }),

  setLoading: (loading) => set({ loading }),

  setError: (error) => set({ error }),
}))

export default useProductStore