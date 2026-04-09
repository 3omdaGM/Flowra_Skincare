import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { cartApi, couponsApi } from '../api'
import useCartStore from '../store/cartStore'
import useUiStore from '../store/uiStore'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'

function CartPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { setCart } = useCartStore()
  const { addToast } = useUiStore()

  const [cart, setLocalCart] = useState(null)
  const [loading, setLoading] = useState(true)
  const [couponCode, setCouponCode] = useState('')
  const [couponLoading, setCouponLoading] = useState(false)
  const [couponData, setCouponData] = useState(null)
  const [couponError, setCouponError] = useState('')
  const [updatingItem, setUpdatingItem] = useState(null)

  useEffect(() => {
    fetchCart()
  }, [])

  const fetchCart = async () => {
    setLoading(true)
    try {
      const res = await cartApi.get()
      setLocalCart(res.data)
      setCart(res.data)
    } catch {
      setLocalCart({ items: [], subtotal: 0 })
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateQuantity = async (itemId, quantity) => {
    if (quantity < 1) return
    setUpdatingItem(itemId)
    try {
      await cartApi.updateItem(itemId, quantity)
      await fetchCart()
    } catch {
      addToast('Failed to update quantity', 'error')
    } finally {
      setUpdatingItem(null)
    }
  }

  const handleRemoveItem = async (itemId) => {
    setUpdatingItem(itemId)
    try {
      await cartApi.removeItem(itemId)
      await fetchCart()
      addToast('Item removed 🗑️', 'success')
    } catch {
      addToast('Failed to remove item', 'error')
    } finally {
      setUpdatingItem(null)
    }
  }

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return
    setCouponLoading(true)
    setCouponError('')
    setCouponData(null)
    try {
      const res = await couponsApi.validate(couponCode, subtotal)
      setCouponData(res.data)
      addToast(`Coupon applied! You save $${res.data.discountAmount?.toFixed(2)} 🎉`, 'success')
    } catch (err) {
      setCouponError(err.response?.data?.message || 'Invalid coupon code')
    } finally {
      setCouponLoading(false)
    }
  }

  if (loading) return <LoadingSpinner />

  const items = cart?.items || []
  const subtotal = cart?.subTotal || 0
  const discount = couponData?.discountAmount || 0
  const shipping = subtotal > 50 ? 0 : 5.99
  const total = subtotal - discount + shipping

  if (items.length === 0) {
    return (
      <div style={{ background: '#fafafa', minHeight: '100vh', paddingTop: '60px' }}>
        <div className="container">
          <EmptyState
            icon="🛒"
            title={t('cart.empty')}
            message="Add some products to your cart to get started"
          />
          <div className="text-center mt-4">
            <Link to="/products" className="btn-flowra text-decoration-none">
              Start Shopping →
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ background: '#fafafa', minHeight: '100vh' }}>
      {/* Header */}
      <div
        style={{
          background: 'linear-gradient(135deg, #0f0f0f, #1a0a12)',
          padding: '50px 0 35px',
        }}
      >
        <div className="container">
          <h1 className="text-white fw-bold display-6">{t('cart.title')}</h1>
          <p style={{ color: 'rgba(255,255,255,0.5)' }}>
            {items.length} item{items.length !== 1 ? 's' : ''} in your cart
          </p>
        </div>
      </div>

      <div className="container py-5">
        <div className="row g-4">
          {/* Cart Items */}
          <div className="col-lg-8">
            <div
              style={{
                background: 'white',
                borderRadius: '20px',
                overflow: 'hidden',
                boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
              }}
            >
              {items.map((item, index) => (
                <div
                  key={item.id}
                  style={{
                    padding: '24px',
                    borderBottom: index < items.length - 1 ? '1px solid #f5f5f5' : 'none',
                    opacity: updatingItem === item.id ? 0.5 : 1,
                    transition: 'opacity 0.3s ease',
                  }}
                >
                  <div className="d-flex gap-4 align-items-center">
                    {/* Image */}
                    <div
                      style={{
                        width: '90px',
                        height: '90px',
                        borderRadius: '14px',
                        overflow: 'hidden',
                        flexShrink: 0,
                        background: '#f8f8f8',
                      }}
                    >
                      <img
                        src={item.productImage || 'https://placehold.co/90x90?text=🌸'}
                        alt={item.productName}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </div>

                    {/* Info */}
                    <div className="flex-grow-1">
                      <h6 className="fw-bold mb-1">{item.productName}</h6>
                      <p style={{ color: '#999', fontSize: '0.85rem', margin: '0 0 8px' }}>
                        {item.variantInfo}
                      </p>
                      <span
                        style={{
                          color: '#e91e8c',
                          fontWeight: 700,
                          fontSize: '1.1rem',
                        }}
                      >
                        ${item.unitPrice?.toFixed(2)}
                      </span>
                    </div>

                    {/* Quantity Controls */}
                    <div
                      className="d-flex align-items-center gap-2"
                      style={{
                        background: '#f8f8f8',
                        borderRadius: '50px',
                        padding: '4px',
                      }}
                    >
                      <button
  onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
  disabled={updatingItem === item.id || item.quantity <= 1}
                        style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '50%',
                          border: 'none',
                          background: item.quantity === 1 ? '#eee' : 'var(--gradient)',
                          color: item.quantity === 1 ? '#999' : 'white',
                          cursor: item.quantity === 1 ? 'default' : 'pointer',
                          fontWeight: 700,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        −
                      </button>
                      <span style={{ fontWeight: 700, minWidth: '24px', textAlign: 'center' }}>
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                        disabled={updatingItem === item.id}
                        style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '50%',
                          border: 'none',
                          background: 'var(--gradient)',
                          color: 'white',
                          cursor: 'pointer',
                          fontWeight: 700,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        +
                      </button>
                    </div>

                    {/* Line Total + Remove */}
                    <div className="text-end">
                      <div style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: '8px' }}>
                        ${(item.unitPrice * item.quantity)?.toFixed(2)}
                      </div>
                      <button
                        onClick={() => handleRemoveItem(item.id)}
                        disabled={updatingItem === item.id}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#ccc',
                          cursor: 'pointer',
                          fontSize: '1.1rem',
                          transition: 'color 0.3s',
                        }}
                        onMouseEnter={(e) => e.target.style.color = '#e91e8c'}
                        onMouseLeave={(e) => e.target.style.color = '#ccc'}
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Continue Shopping */}
            <div className="mt-3">
              <Link
                to="/products"
                className="text-decoration-none"
                style={{ color: '#e91e8c', fontWeight: 500 }}
              >
                ← Continue Shopping
              </Link>
            </div>
          </div>

          {/* Order Summary */}
          <div className="col-lg-4">
            <div
              style={{
                background: 'white',
                borderRadius: '20px',
                padding: '28px',
                boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
                position: 'sticky',
                top: '100px',
              }}
            >
              <h5 className="fw-bold mb-4">Order Summary</h5>

              {/* Coupon */}
              <div className="mb-4">
                <label style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '8px', display: 'block' }}>
                  🎟️ {t('cart.coupon')}
                </label>
                <div className="d-flex gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    placeholder="ENTER CODE"
                    style={{
                      flex: 1,
                      border: '1px solid #eee',
                      borderRadius: '10px',
                      padding: '10px 14px',
                      fontSize: '0.9rem',
                      outline: 'none',
                      letterSpacing: '1px',
                    }}
                  />
                  <button
                    onClick={handleApplyCoupon}
                    disabled={couponLoading}
                    className="btn-flowra"
                    style={{ padding: '10px 16px', fontSize: '0.85rem' }}
                  >
                    {couponLoading ? '...' : t('cart.apply')}
                  </button>
                </div>
                {couponError && (
                  <p style={{ color: '#dc3545', fontSize: '0.8rem', marginTop: '6px' }}>
                    ❌ {couponError}
                  </p>
                )}
                {couponData && (
                  <p style={{ color: '#28a745', fontSize: '0.8rem', marginTop: '6px' }}>
                    ✅ Coupon applied! Saving ${discount.toFixed(2)}
                  </p>
                )}
              </div>

              {/* Totals */}
              <div className="d-flex flex-column gap-3 mb-4">
                <div className="d-flex justify-content-between">
                  <span style={{ color: '#666' }}>Subtotal</span>
                  <span className="fw-semibold">${subtotal.toFixed(2)}</span>
                </div>
                {discount > 0 && (
                  <div className="d-flex justify-content-between">
                    <span style={{ color: '#28a745' }}>Discount</span>
                    <span style={{ color: '#28a745', fontWeight: 600 }}>
                      -${discount.toFixed(2)}
                    </span>
                  </div>
                )}
                <div className="d-flex justify-content-between">
                  <span style={{ color: '#666' }}>Shipping</span>
                  <span className="fw-semibold">
                    {shipping === 0 ? (
                      <span style={{ color: '#28a745' }}>FREE</span>
                    ) : (
                      `$${shipping.toFixed(2)}`
                    )}
                  </span>
                </div>
                {shipping > 0 && (
                  <p style={{ color: '#999', fontSize: '0.8rem', margin: 0 }}>
                    Free shipping on orders over $50
                  </p>
                )}
                <div
                  className="d-flex justify-content-between pt-3"
                  style={{ borderTop: '2px solid #f0f0f0' }}
                >
                  <span className="fw-bold fs-5">{t('cart.total')}</span>
                  <span
                    className="fw-bold fs-5"
                    style={{ color: '#e91e8c' }}
                  >
                    ${total.toFixed(2)}
                  </span>
                </div>
              </div>

              <button
                onClick={() => navigate('/checkout', {
                  state: { couponCode: couponData ? couponCode : null, total }
                })}
                className="btn-flowra w-100"
                style={{ padding: '14px', fontSize: '1rem' }}
              >
                {t('cart.checkout')} →
              </button>

              {/* Trust */}
              <div className="d-flex justify-content-center gap-4 mt-4">
                {['🔒 Secure', '↩️ Returns', '💳 Easy Pay'].map((item) => (
                  <span key={item} style={{ color: '#999', fontSize: '0.75rem' }}>
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CartPage