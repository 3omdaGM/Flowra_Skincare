import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ordersApi } from '../api'
import LoadingSpinner from '../components/LoadingSpinner'

const statusMap = {
  0: 'Pending',
  1: 'Confirmed',
  2: 'Processing',
  3: 'Shipped',
  4: 'Delivered',
  5: 'Cancelled',
  6: 'Refunded',
}

const statusColors = {
  Pending: { bg: '#fff3cd', color: '#856404' },
  Processing: { bg: '#cce5ff', color: '#004085' },
  Shipped: { bg: '#d4edda', color: '#155724' },
  Delivered: { bg: '#d1ecf1', color: '#0c5460' },
  Cancelled: { bg: '#f8d7da', color: '#721c24' },
  Refunded: { bg: '#e2e3e5', color: '#383d41' },
}

const statusSteps = ['Pending', 'Processing', 'Shipped', 'Delivered']

function OrderDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [cancelling, setCancelling] = useState(false)

  useEffect(() => {
    ordersApi.getById(id)
      .then((res) => setOrder(res.data))
      .catch(() => navigate('/orders'))
      .finally(() => setLoading(false))
  }, [id])

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return
    setCancelling(true)
    try {
      await ordersApi.cancelOrder(id)
      setOrder({ ...order, status: 5 })
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel order')
    } finally {
      setCancelling(false)
    }
  }

  if (loading) return <LoadingSpinner />
  if (!order) return null

  const statusLabel = statusMap[order.status]
  const currentStep = statusSteps.indexOf(statusLabel)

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
          <button
            onClick={() => navigate('/orders')}
            style={{
              background: 'rgba(255,255,255,0.1)',
              border: '1px solid rgba(255,255,255,0.2)',
              color: 'white',
              borderRadius: '50px',
              padding: '6px 16px',
              cursor: 'pointer',
              fontSize: '0.85rem',
              marginBottom: '16px',
            }}
          >
            ← Back to Orders
          </button>
          <div className="d-flex align-items-center gap-3 flex-wrap">
            <h1 className="text-white fw-bold display-6 mb-0">
              Order #{order.orderNumber}
            </h1>
            <span
              style={{
                background: statusColors[statusLabel]?.bg || '#eee',
                color: statusColors[statusLabel]?.color || '#666',
                padding: '6px 16px',
                borderRadius: '50px',
                fontSize: '0.9rem',
                fontWeight: 600,
              }}
            >
              {statusLabel}
            </span>
          </div>
          <p style={{ color: 'rgba(255,255,255,0.5)', marginTop: '8px' }}>
            Placed on {new Date(order.createdAt).toLocaleDateString('en-US', {
              year: 'numeric', month: 'long', day: 'numeric',
            })}
          </p>
        </div>
      </div>

      <div className="container py-5">
        {/* Status Timeline */}
        {!['Cancelled', 'Refunded'].includes(statusLabel) && (
          <div
            style={{
              background: 'white',
              borderRadius: '20px',
              padding: '32px',
              boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
              marginBottom: '24px',
            }}
          >
            <h6 className="fw-bold mb-4">Order Timeline</h6>
            <div className="d-flex align-items-center justify-content-between position-relative">
              <div
                style={{
                  position: 'absolute',
                  top: '20px',
                  left: '10%',
                  right: '10%',
                  height: '3px',
                  background: '#f0f0f0',
                  zIndex: 0,
                }}
              >
                <div
                  style={{
                    height: '100%',
                    width: currentStep >= 0
                      ? `${(currentStep / (statusSteps.length - 1)) * 100}%`
                      : '0%',
                    background: 'var(--gradient)',
                    transition: 'width 0.5s ease',
                    borderRadius: '3px',
                  }}
                />
              </div>
              {statusSteps.map((step, i) => (
                <div
                  key={step}
                  className="text-center position-relative"
                  style={{ zIndex: 1, flex: 1 }}
                >
                  <div
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      background: i <= currentStep ? 'var(--gradient)' : 'white',
                      border: i <= currentStep ? 'none' : '2px solid #eee',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      margin: '0 auto 10px',
                      color: i <= currentStep ? 'white' : '#ccc',
                      fontWeight: 700,
                      fontSize: '0.85rem',
                      boxShadow: i <= currentStep
                        ? '0 4px 12px rgba(233,30,140,0.3)'
                        : 'none',
                      transition: 'all 0.3s ease',
                    }}
                  >
                    {i < currentStep ? '✓' : i + 1}
                  </div>
                  <div
                    style={{
                      fontSize: '0.8rem',
                      fontWeight: i === currentStep ? 700 : 400,
                      color: i <= currentStep ? '#1a1a1a' : '#ccc',
                    }}
                  >
                    {step}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="row g-4">
          {/* Order Items */}
          <div className="col-lg-8">
            <div
              style={{
                background: 'white',
                borderRadius: '20px',
                padding: '28px',
                boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
              }}
            >
              <h6 className="fw-bold mb-4">
                📦 Order Items ({order.items?.length})
              </h6>
              <div className="d-flex flex-column gap-3">
                {order.items?.map((item) => (
                  <div
                    key={item.id}
                    className="d-flex gap-3 align-items-center"
                    style={{
                      padding: '16px',
                      background: '#fafafa',
                      borderRadius: '12px',
                    }}
                  >
                    <div
                      style={{
                        width: '70px',
                        height: '70px',
                        borderRadius: '10px',
                        overflow: 'hidden',
                        background: '#f0f0f0',
                        flexShrink: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.8rem',
}}
>
  {item.imageUrl ? (
    <img
      src={item.imageUrl}
      alt={item.productName}
      style={{
        width: '100%',
        height: '100%',
        objectFit: 'cover',
      }}
    />
  ) : (
    '🌸'
  )}
</div>
                    <div className="flex-grow-1">
                      <h6 className="fw-bold mb-1" style={{ fontSize: '0.95rem' }}>
                        {item.productName}
                      </h6>
                      {item.variantDescription && (
                        <p style={{ color: '#aaa', fontSize: '0.8rem', margin: '0 0 4px' }}>
                          {item.variantDescription}
                        </p>
                      )}
                      <p style={{ color: '#999', fontSize: '0.8rem', margin: 0 }}>
                        Qty: {item.quantity} × ${item.unitPrice?.toFixed(2)}
                      </p>
                    </div>
                    <div className="fw-bold" style={{ color: '#e91e8c', fontSize: '1rem' }}>
                      ${item.lineTotal?.toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Summary + Address + Cancel */}
          <div className="col-lg-4">
            {/* Order Summary */}
            <div
              style={{
                background: 'white',
                borderRadius: '20px',
                padding: '24px',
                boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
                marginBottom: '16px',
              }}
            >
              <h6 className="fw-bold mb-4">💰 Order Summary</h6>
              <div className="d-flex flex-column gap-2">
                <div className="d-flex justify-content-between">
                  <span style={{ color: '#666', fontSize: '0.9rem' }}>Subtotal</span>
                  <span className="fw-semibold">${order.subTotal?.toFixed(2)}</span>
                </div>
                {order.discountAmount > 0 && (
                  <div className="d-flex justify-content-between">
                    <span style={{ color: '#28a745', fontSize: '0.9rem' }}>Discount</span>
                    <span style={{ color: '#28a745', fontWeight: 600 }}>
                      -${order.discountAmount?.toFixed(2)}
                    </span>
                  </div>
                )}
                <div className="d-flex justify-content-between">
                  <span style={{ color: '#666', fontSize: '0.9rem' }}>Shipping</span>
                  <span className="fw-semibold">
                    {order.shippingCost === 0
                      ? <span style={{ color: '#28a745' }}>FREE</span>
                      : `$${order.shippingCost?.toFixed(2)}`}
                  </span>
                </div>
                {order.taxAmount > 0 && (
                  <div className="d-flex justify-content-between">
                    <span style={{ color: '#666', fontSize: '0.9rem' }}>Tax</span>
                    <span className="fw-semibold">${order.taxAmount?.toFixed(2)}</span>
                  </div>
                )}
                {order.couponCode && (
                  <div className="d-flex justify-content-between">
                    <span style={{ color: '#666', fontSize: '0.9rem' }}>Coupon</span>
                    <span style={{ color: '#e91e8c', fontWeight: 600, fontSize: '0.85rem' }}>
                      🎟️ {order.couponCode}
                    </span>
                  </div>
                )}
                <div
                  className="d-flex justify-content-between pt-3 mt-1"
                  style={{ borderTop: '2px solid #f0f0f0' }}
                >
                  <span className="fw-bold">Total</span>
                  <span className="fw-bold" style={{ color: '#e91e8c', fontSize: '1.1rem' }}>
                    ${order.totalAmount?.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            {/* Shipping Address */}
            {order.shippingAddress && (
              <div
                style={{
                  background: 'white',
                  borderRadius: '20px',
                  padding: '24px',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
                  marginBottom: '16px',
                }}
              >
                <h6 className="fw-bold mb-3">📍 Shipping Address</h6>
                <div style={{ color: '#666', fontSize: '0.9rem', lineHeight: 1.8 }}>
                  <p className="mb-1 fw-semibold" style={{ color: '#1a1a1a' }}>
                    {order.shippingAddress.fullName}
                  </p>
                  <p className="mb-1">{order.shippingAddress.street}</p>
                  <p className="mb-1">
                    {order.shippingAddress.city}
                    {order.shippingAddress.state && `, ${order.shippingAddress.state}`}
                    {order.shippingAddress.zipCode && ` ${order.shippingAddress.zipCode}`}
                  </p>
                  <p className="mb-1">{order.shippingAddress.country}</p>
                  {order.shippingAddress.phone && (
                    <p className="mb-0">📞 {order.shippingAddress.phone}</p>
                  )}
                </div>
              </div>
            )}

            {/* Cancel Order */}
            {[0, 1 ,2].includes(order.status) && (
              <button
                onClick={handleCancel}
                disabled={cancelling}
                style={{
                  width: '100%',
                  padding: '12px',
                  background: 'transparent',
                  border: '2px solid #dc3545',
                  color: '#dc3545',
                  borderRadius: '12px',
                  fontWeight: 600,
                  cursor: cancelling ? 'not-allowed' : 'pointer',
                  fontSize: '0.95rem',
                  opacity: cancelling ? 0.7 : 1,
                }}
              >
                {cancelling ? 'Cancelling...' : '✕ Cancel Order'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default OrderDetailPage