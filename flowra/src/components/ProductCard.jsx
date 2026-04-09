import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import useUiStore from '../store/uiStore'
import { cartApi } from '../api'

function ProductCard({ product }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const addToast = useUiStore((state) => state.addToast)

  const handleAddToCart = async (e) => {
    e.stopPropagation()
    // If no variants, go to product page to select one
    if (!product.variants?.[0]?.id) {
      navigate(`/products/${product.id}`)
      return
    }
    try {
      // ✅ FIXED: send productId + variantId (not productVariantId)
      await cartApi.addItem({
        productId: product.id,
        variantId: product.variants[0].id,
        quantity: 1,
      })
      addToast(t('products.addToCart') + ' ✅', 'success')
    } catch {
      addToast('Failed to add to cart', 'error')
    }
  }

  const handleClick = () => {
    const identifier = product.slug && !/[^\x00-\x7F]/.test(product.slug)
      ? product.slug
      : product.id
    navigate(`/products/${identifier}`)
  }

  return (
    <div
      className="card h-100 shadow-sm border-0"
      style={{ cursor: 'pointer', borderRadius: '12px', overflow: 'hidden' }}
      onClick={handleClick}
    >
      <div style={{ height: '220px', overflow: 'hidden', backgroundColor: '#f8f8f8' }}>
        <img
          src={
            product.mainImageUrl ||
            product.images?.[0]?.imageUrl ||
            product.images?.[0]?.url ||
            'https://placehold.co/400x220?text=Flowra'
          }
          alt={product.name}
          className="w-100 h-100"
          style={{ objectFit: 'cover' }}
        />
      </div>

      <div className="card-body d-flex flex-column">
        <p className="text-muted small mb-1">{product.categoryName}</p>
        <h6 className="card-title fw-bold mb-1">{product.name}</h6>

        <div className="d-flex align-items-center mb-2">
          <span className="text-warning me-1">★</span>
          <small className="text-muted">{product.averageRating?.toFixed(1) || 'New'}</small>
        </div>

        <div className="mt-auto d-flex justify-content-between align-items-center">
          <span className="fw-bold" style={{ color: '#e91e8c', fontSize: '1.1rem' }}>
            ${(product.basePrice || product.price)?.toFixed(2)}
          </span>

          {(product.totalStock > 0 || product.stock > 0) ? (
            <button
              className="btn btn-sm text-white"
              style={{ backgroundColor: '#e91e8c', borderRadius: '20px' }}
              onClick={handleAddToCart}
            >
              {t('products.addToCart')}
            </button>
          ) : (
            <span className="badge bg-secondary">{t('products.outOfStock')}</span>
          )}
        </div>
      </div>
    </div>
  )
}

export default ProductCard