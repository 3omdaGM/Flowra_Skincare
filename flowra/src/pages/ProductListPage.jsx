import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { categoriesApi } from '../api'
import { useProducts } from '../hooks/useProducts'
import useProductStore from '../store/productStore'
import ProductCard from '../components/ProductCard'
import Pagination from '../components/Pagination'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'

function ProductListPage() {
  const { t } = useTranslation()
  const [searchParams, setSearchParams] = useSearchParams()
  const [categories, setCategories] = useState([])
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '')
  const { filters, setFilters, pagination } = useProductStore()
  const { products, loading } = useProducts()

  useEffect(() => {
    categoriesApi.getAll().then((res) => setCategories(res.data)).catch(() => {})
  }, [])

  useEffect(() => {
    const search = searchParams.get('search')
    if (search) setFilters({ search })
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    setFilters({ search: searchInput })
    setSearchParams(searchInput ? { search: searchInput } : {})
  }

  const handleCategory = (id) => {
    setFilters({ categoryId: id })
  }

  const handleSort = (e) => {
    setFilters({ sortBy: e.target.value })
  }

  const handlePageChange = (page) => {
    useProductStore.setState((s) => ({
      pagination: { ...s.pagination, pageNumber: page },
    }))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handlePriceRange = (min, max) => {
    setFilters({ minPrice: min, maxPrice: max })
  }

  const priceRanges = [
    { label: 'All Prices', min: null, max: null },
    { label: 'Under $25', min: null, max: 25 },
    { label: '$25 - $50', min: 25, max: 50 },
    { label: '$50 - $100', min: 50, max: 100 },
    { label: 'Over $100', min: 100, max: null },
  ]

  return (
    <div style={{ background: '#fafafa', minHeight: '100vh' }}>
      {/* Header Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, #0f0f0f, #1a0a12)',
          padding: '60px 0 40px',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(circle at 30% 50%, rgba(233,30,140,0.12), transparent)',
          }}
        />
        <div className="container position-relative" style={{ zIndex: 2 }}>
          <span className="badge-flowra mb-3 d-inline-block">Our Collection</span>
          <h1 className="text-white fw-bold display-5 mb-2">{t('nav.products')}</h1>
          <p style={{ color: 'rgba(255,255,255,0.5)' }}>
            {pagination.totalCount > 0 && `${pagination.totalCount} products found`}
          </p>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="mt-4">
            <div
              className="d-flex gap-2"
              style={{ maxWidth: '520px' }}
            >
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder={t('products.search')}
                style={{
                  flex: 1,
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(255,255,255,0.15)',
                  borderRadius: '50px',
                  padding: '12px 24px',
                  color: 'white',
                  fontSize: '0.95rem',
                  outline: 'none',
                }}
              />
              <button
                type="submit"
                className="btn-flowra"
                style={{ padding: '12px 28px', whiteSpace: 'nowrap' }}
              >
                Search 🔍
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="container py-5">
        <div className="row g-4">
          {/* Sidebar */}
          <div className="col-lg-3">
            <div
              style={{
                background: 'white',
                borderRadius: '16px',
                padding: '24px',
                boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
                position: 'sticky',
                top: '100px',
              }}
            >
              {/* Sort */}
              <div className="mb-4">
                <h6 className="fw-bold mb-3" style={{ color: '#1a1a1a' }}>
                  🔃 {t('products.sort')}
                </h6>
                <select
                  className="form-select"
                  value={filters.sortBy}
                  onChange={handleSort}
                  style={{ borderRadius: '10px', border: '1px solid #eee' }}
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                </select>
              </div>

              {/* Categories */}
              <div className="mb-4">
                <h6 className="fw-bold mb-3" style={{ color: '#1a1a1a' }}>
                  🏷️ {t('products.category')}
                </h6>
                <div className="d-flex flex-column gap-2">
                  <button
                    onClick={() => handleCategory(null)}
                    style={{
                      background: !filters.categoryId ? 'var(--gradient)' : 'transparent',
                      color: !filters.categoryId ? 'white' : '#666',
                      border: !filters.categoryId ? 'none' : '1px solid #eee',
                      borderRadius: '10px',
                      padding: '8px 16px',
                      textAlign: 'left',
                      cursor: 'pointer',
                      fontWeight: 500,
                      fontSize: '0.9rem',
                      transition: 'all 0.3s ease',
                    }}
                  >
                    All Categories
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => handleCategory(cat.id)}
                      style={{
                        background: filters.categoryId === cat.id ? 'var(--gradient)' : 'transparent',
                        color: filters.categoryId === cat.id ? 'white' : '#666',
                        border: filters.categoryId === cat.id ? 'none' : '1px solid #eee',
                        borderRadius: '10px',
                        padding: '8px 16px',
                        textAlign: 'left',
                        cursor: 'pointer',
                        fontWeight: 500,
                        fontSize: '0.9rem',
                        transition: 'all 0.3s ease',
                      }}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div>
                <h6 className="fw-bold mb-3" style={{ color: '#1a1a1a' }}>
                  💰 {t('products.price')}
                </h6>
                <div className="d-flex flex-column gap-2">
                  {priceRanges.map((range) => (
                    <button
                      key={range.label}
                      onClick={() => handlePriceRange(range.min, range.max)}
                      style={{
                        background:
                          filters.minPrice === range.min && filters.maxPrice === range.max
                            ? 'var(--gradient)'
                            : 'transparent',
                        color:
                          filters.minPrice === range.min && filters.maxPrice === range.max
                            ? 'white'
                            : '#666',
                        border:
                          filters.minPrice === range.min && filters.maxPrice === range.max
                            ? 'none'
                            : '1px solid #eee',
                        borderRadius: '10px',
                        padding: '8px 16px',
                        textAlign: 'left',
                        cursor: 'pointer',
                        fontWeight: 500,
                        fontSize: '0.9rem',
                        transition: 'all 0.3s ease',
                      }}
                    >
                      {range.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Products Grid */}
          <div className="col-lg-9">
            {loading ? (
              <LoadingSpinner />
            ) : products.length === 0 ? (
              <EmptyState
                icon="🔍"
                title="No products found"
                message="Try adjusting your filters or search term"
              />
            ) : (
              <>
                <div className="row g-4 stagger-children">
                  {products.map((product) => (
                    <div
                      key={product.id}
                      className="col-sm-6 col-xl-4 animate-fadeInUp"
                    >
                      <ProductCard product={product} />
                    </div>
                  ))}
                </div>

                <div className="mt-5">
                  <Pagination
                    pagination={pagination}
                    onPageChange={handlePageChange}
                  />
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductListPage