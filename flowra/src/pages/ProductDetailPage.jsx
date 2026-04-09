import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { productsApi, cartApi } from '../api'
import useAuthStore from '../store/authStore'
import useUiStore from '../store/uiStore'
import LoadingSpinner from '../components/LoadingSpinner'

function ProductDetailPage() {
  const { slug } = useParams()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { accessToken } = useAuthStore()
  const { addToast } = useUiStore()

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedVariant, setSelectedVariant] = useState(null)
  const [selectedImage, setSelectedImage] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [addingToCart, setAddingToCart] = useState(false)

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true)
      try {
        let res
        if (!isNaN(slug)) {
          res = await productsApi.getById(parseInt(slug))
        } else {
          res = await productsApi.getBySlug(slug)
        }

        if (!res || !res.data) {
          addToast('Product not found.', 'error')
          navigate('/products')
          return
        }

        setProduct(res.data)
        if (res.data.variants?.length > 0) {
          setSelectedVariant(res.data.variants[0])
        }
      } catch {
        addToast('Product not found.', 'error')
        navigate('/products')
      } finally {
        setLoading(false)
      }
    }
    fetchProduct()
  }, [slug])

  const handleAddToCart = async () => {
    if (!accessToken) {
      addToast('Please login to add items to cart', 'error')
      navigate('/login')
      return
    }
    if (!selectedVariant) {
      addToast('Please select a variant', 'error')
      return
    }
    setAddingToCart(true)
    try {
      // ✅ FIXED: send productId + variantId (not productVariantId)
      await cartApi.addItem({
        productId: product.id,
        variantId: selectedVariant.id,
        quantity,
      })
      addToast('Added to cart! 🛒', 'success')
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to add to cart', 'error')
    } finally {
      setAddingToCart(false)
    }
  }

  if (loading) return <LoadingSpinner />
  if (!product) return null

  const inStock = selectedVariant ? selectedVariant.stockQuantity > 0 : false

  return (
    <div style={{ background: '#fafafa', minHeight: '100vh' }}>
      <div className="container py-5">

        {/* Breadcrumb */}
        <nav className="mb-4">
          <span
            onClick={() => navigate('/')}
            style={{ color: '#999', cursor: 'pointer', fontSize: '0.9rem' }}
          >
            Home
          </span>
          <span style={{ color: '#999', margin: '0 8px' }}>›</span>
          <span
            onClick={() => navigate('/products')}
            style={{ color: '#999', cursor: 'pointer', fontSize: '0.9rem' }}
          >
            Products
          </span>
          <span style={{ color: '#999', margin: '0 8px' }}>›</span>
          <span style={{ color: '#e91e8c', fontSize: '0.9rem', fontWeight: 500 }}>
            {product.name}
          </span>
        </nav>

        <div className="row g-5">
          {/* Images */}
          <div className="col-lg-6">
            <div
              style={{
                borderRadius: '20px',
                overflow: 'hidden',
                background: 'white',
                boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
                marginBottom: '16px',
                height: '460px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <img
                src={
                  product.images?.[selectedImage]?.imageUrl ||
                  product.mainImageUrl ||
                  'https://placehold.co/500x460?text=Flowra'
                }
                alt={product.name}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  transition: 'all 0.4s ease',
                }}
              />
            </div>

            {product.images?.length > 1 && (
              <div className="d-flex gap-2 overflow-auto pb-2">
                {product.images.map((img, i) => (
                  <div
                    key={i}
                    onClick={() => setSelectedImage(i)}
                    style={{
                      width: '80px',
                      height: '80px',
                      borderRadius: '12px',
                      overflow: 'hidden',
                      cursor: 'pointer',
                      border: selectedImage === i
                        ? '2px solid #e91e8c'
                        : '2px solid transparent',
                      flexShrink: 0,
                      transition: 'all 0.3s ease',
                    }}
                  >
                    <img
                      src={img.imageUrl}
                      alt=""
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="col-lg-6">
            <div className="animate-fadeInUp">
              <div className="d-flex align-items-center gap-2 mb-3">
                <span
                  style={{
                    background: 'var(--gradient-soft)',
                    color: '#e91e8c',
                    padding: '4px 14px',
                    borderRadius: '50px',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                  }}
                >
                  {product.categoryName}
                </span>
                {product.isFeatured && (
                  <span className="badge-flowra">⭐ Featured</span>
                )}
              </div>

              <h1 className="fw-bold mb-2" style={{ fontSize: '2rem', lineHeight: 1.2 }}>
                {product.name}
              </h1>

              <div className="d-flex align-items-center gap-2 mb-3">
                <div>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span
                      key={star}
                      style={{
                        color: star <= Math.round(product.averageRating || 0)
                          ? '#ffc107'
                          : '#ddd',
                        fontSize: '1.1rem',
                      }}
                    >
                      ★
                    </span>
                  ))}
                </div>
                <span style={{ color: '#999', fontSize: '0.9rem' }}>
                  {product.averageRating?.toFixed(1) || 'No reviews yet'}
                  {product.reviewCount > 0 && ` (${product.reviewCount} reviews)`}
                </span>
              </div>

              <div className="mb-4">
                <span className="fw-bold" style={{ fontSize: '2.2rem', color: '#e91e8c' }}>
                  ${(product.basePrice || product.price)?.toFixed(2)}
                </span>
              </div>

              <p style={{ color: '#666', lineHeight: 1.8, marginBottom: '28px' }}>
                {product.description}
              </p>

              {product.variants?.length > 0 && (
                <div className="mb-4">
                  <h6 className="fw-bold mb-3">Select Variant</h6>
                  <div className="d-flex flex-wrap gap-2">
                    {product.variants.map((variant) => (
                      <button
                        key={variant.id}
                        onClick={() => setSelectedVariant(variant)}
                        style={{
                          background: selectedVariant?.id === variant.id
                            ? 'var(--gradient)'
                            : 'white',
                          color: selectedVariant?.id === variant.id ? 'white' : '#666',
                          border: selectedVariant?.id === variant.id
                            ? 'none'
                            : '1px solid #eee',
                          borderRadius: '10px',
                          padding: '8px 18px',
                          cursor: variant.stockQuantity > 0 ? 'pointer' : 'not-allowed',
                          opacity: variant.stockQuantity > 0 ? 1 : 0.4,
                          fontWeight: 500,
                          fontSize: '0.9rem',
                          transition: 'all 0.3s ease',
                          boxShadow: selectedVariant?.id === variant.id
                            ? '0 4px 15px rgba(233,30,140,0.3)'
                            : 'none',
                        }}
                      >
                        {variant.size && `${variant.size}`}
                        {variant.scent && ` · ${variant.scent}`}
                        {variant.stockQuantity === 0 && ' (Out of Stock)'}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="mb-4">
                <h6 className="fw-bold mb-3">Quantity</h6>
                <div
                  className="d-flex align-items-center gap-3"
                  style={{
                    background: 'white',
                    borderRadius: '50px',
                    padding: '6px',
                    border: '1px solid #eee',
                    display: 'inline-flex',
                  }}
                >
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '50%',
                      border: 'none',
                      background: quantity === 1 ? '#f5f5f5' : 'var(--gradient)',
                      color: quantity === 1 ? '#999' : 'white',
                      fontWeight: 700,
                      cursor: quantity === 1 ? 'default' : 'pointer',
                      fontSize: '1.1rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    −
                  </button>
                  <span style={{ fontWeight: 700, fontSize: '1.1rem', minWidth: '24px', textAlign: 'center' }}>
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '50%',
                      border: 'none',
                      background: 'var(--gradient)',
                      color: 'white',
                      fontWeight: 700,
                      cursor: 'pointer',
                      fontSize: '1.1rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="d-flex gap-3">
                <button
                  onClick={handleAddToCart}
                  disabled={!inStock || addingToCart}
                  className="btn-flowra flex-grow-1"
                  style={{
                    opacity: !inStock ? 0.5 : 1,
                    cursor: !inStock ? 'not-allowed' : 'pointer',
                    padding: '14px',
                    fontSize: '1rem',
                  }}
                >
                  {addingToCart
                    ? 'Adding...'
                    : !inStock
                    ? t('products.outOfStock')
                    : `🛒 ${t('products.addToCart')}`}
                </button>
              </div>

              <div
                className="d-flex gap-4 mt-4 pt-4"
                style={{ borderTop: '1px solid #f0f0f0' }}
              >
                {[
                  { icon: '🚚', text: 'Free Shipping' },
                  { icon: '↩️', text: '30-Day Returns' },
                  { icon: '🔒', text: 'Secure Payment' },
                ].map((badge) => (
                  <div key={badge.text} className="text-center">
                    <div style={{ fontSize: '1.4rem' }}>{badge.icon}</div>
                    <div style={{ fontSize: '0.75rem', color: '#999', marginTop: '4px' }}>
                      {badge.text}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {product.reviews?.length > 0 && (
          <div className="mt-5 pt-4" style={{ borderTop: '1px solid #eee' }}>
            <h3 className="fw-bold mb-4">Customer Reviews</h3>
            <div className="row g-4">
              {product.reviews.map((review) => (
                <div key={review.id} className="col-md-6">
                  <div
                    style={{
                      background: 'white',
                      borderRadius: '16px',
                      padding: '20px',
                      boxShadow: '0 4px 16px rgba(0,0,0,0.05)',
                    }}
                  >
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <div className="d-flex align-items-center gap-2">
                        <div
                          style={{
                            width: '36px',
                            height: '36px',
                            background: 'var(--gradient)',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'white',
                            fontWeight: 700,
                            fontSize: '0.85rem',
                          }}
                        >
                          {review.userName?.[0]?.toUpperCase()}
                        </div>
                        <span className="fw-semibold">{review.userName}</span>
                      </div>
                      <div>
                        {[1, 2, 3, 4, 5].map((s) => (
                          <span
                            key={s}
                            style={{ color: s <= review.rating ? '#ffc107' : '#ddd' }}
                          >
                            ★
                          </span>
                        ))}
                      </div>
                    </div>
                    <p style={{ color: '#666', fontSize: '0.9rem', margin: 0 }}>
                      {review.comment}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default ProductDetailPage