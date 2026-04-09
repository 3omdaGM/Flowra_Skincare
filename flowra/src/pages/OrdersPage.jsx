import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ordersApi } from '../api'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'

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
  Confirmed: { bg: '#e8d5f5', color: '#6a1b9a' },
  Processing: { bg: '#cce5ff', color: '#004085' },
  Shipped: { bg: '#d4edda', color: '#155724' },
  Delivered: { bg: '#d1ecf1', color: '#0c5460' },
  Cancelled: { bg: '#f8d7da', color: '#721c24' },
  Refunded: { bg: '#e2e3e5', color: '#383d41' },
}

function OrdersPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [hiddenOrders, setHiddenOrders] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('hiddenOrders') || '[]')
    } catch {
      return []
    }
  })

  useEffect(() => {
    ordersApi.getMyOrders()
      .then((res) => setOrders(res.data.items || res.data))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false))
  }, [])

  const handleHideOrder = (e, orderId) => {
    e.stopPropagation() // prevent navigating to order detail
    const updated = [...hiddenOrders, orderId]
    setHiddenOrders(updated)
    localStorage.setItem('hiddenOrders', JSON.stringify(updated))
  }

  const visibleOrders = orders.filter((o) => !hiddenOrders.includes(o.id))

  if (loading) return <LoadingSpinner />

  return (
    <div style={{ background: '#fafafa', minHeight: '100vh' }}>
      <div
        style={{
          background: 'linear-gradient(135deg, #0f0f0f, #1a0a12)',
          padding: '50px 0 35px',
        }}
      >
        <div className="container">
          <h1 className="text-white fw-bold display-6">{t('orders.title')}</h1>
          <p style={{ color: 'rgba(255,255,255,0.5)' }}>
            {visibleOrders.length} order{visibleOrders.length !== 1 ? 's' : ''} total
          </p>
        </div>
      </div>

      <div className="container py-5">
        {visibleOrders.length === 0 ? (
          <>
            <EmptyState
              icon="📦"
              title={t('orders.empty')}
              message="Your orders will appear here once you make a purchase"
            />
            <div className="text-center mt-4">
              <button
                onClick={() => navigate('/products')}
                className="btn-flowra"
              >
                Start Shopping →
              </button>
            </div>
          </>
        ) : (
          <div className="d-flex flex-column gap-3">
            {visibleOrders.map((order) => {
              const statusLabel = statusMap[order.status]
              const isCancelled = order.status === 5

              return (
                <div
                  key={order.id}
                  onClick={() => navigate(`/orders/${order.id}`)}
                  style={{
                    background: 'white',
                    borderRadius: '16px',
                    padding: '24px',
                    boxShadow: '0 4px 16px rgba(0,0,0,0.05)',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    border: isCancelled
                      ? '1px solid #f8d7da'
                      : '1px solid transparent',
                    opacity: isCancelled ? 0.85 : 1,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)'
                    e.currentTarget.style.boxShadow = '0 8px 32px rgba(233,30,140,0.12)'
                    if (!isCancelled)
                      e.currentTarget.style.borderColor = 'rgba(233,30,140,0.2)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)'
                    e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.05)'
                    e.currentTarget.style.borderColor = isCancelled ? '#f8d7da' : 'transparent'
                  }}
                >
                  <div className="d-flex justify-content-between align-items-start flex-wrap gap-3">
                    {/* Left */}
                    <div>
                      <div className="d-flex align-items-center gap-3 mb-2">
                        <h6 className="fw-bold mb-0">Order #{order.orderNumber}</h6>
                        <span
                          style={{
                            background: statusColors[statusLabel]?.bg || '#eee',
                            color: statusColors[statusLabel]?.color || '#666',
                            padding: '3px 12px',
                            borderRadius: '50px',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                          }}
                        >
                          {statusLabel}
                        </span>
                      </div>
                      <p style={{ color: '#999', fontSize: '0.85rem', margin: '0 0 4px' }}>
                        📅 {new Date(order.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric', month: 'long', day: 'numeric',
                        })}
                      </p>
                      <p style={{ color: '#999', fontSize: '0.85rem', margin: 0 }}>
                        📦 {order.itemCount} item{order.itemCount !== 1 ? 's' : ''}
                      </p>
                    </div>

                    {/* Right */}
                    <div className="text-end d-flex flex-column align-items-end gap-2">
                      <div className="fw-bold" style={{ fontSize: '1.3rem', color: '#e91e8c' }}>
                        ${order.totalAmount?.toFixed(2)}
                      </div>
                      {isCancelled ? (
                        <button
                          onClick={(e) => handleHideOrder(e, order.id)}
                          style={{
                            background: 'transparent',
                            border: '1px solid #dc3545',
                            color: '#dc3545',
                            borderRadius: '8px',
                            padding: '4px 12px',
                            fontSize: '0.8rem',
                            fontWeight: 500,
                            cursor: 'pointer',
                          }}
                        >
                          ✕ Remove from list
                        </button>
                      ) : (
                        <span style={{ color: '#e91e8c', fontSize: '0.85rem', fontWeight: 500 }}>
                          {t('orders.details')} →
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default OrdersPage