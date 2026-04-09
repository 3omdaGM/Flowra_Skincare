import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ordersApi, productsApi } from '../../api'
import LoadingSpinner from '../../components/LoadingSpinner'

function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [recentOrders, setRecentOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [ordersRes, productsRes] = await Promise.all([
          ordersApi.getAll(),
          productsApi.getAll({ pageSize: 100 }),
        ])
        const orders = ordersRes.data?.items || ordersRes.data || []
        const products = productsRes.data?.items || []
        const revenue = orders
          .filter((o) => o.status !== 'Cancelled' && o.status !== 'Refunded')
          .reduce((sum, o) => sum + (o.totalAmount || 0), 0)
        setStats({
          totalOrders: orders.length,
          totalProducts: products.length,
          totalRevenue: revenue,
          pendingOrders: orders.filter((o) => o.status === 'Pending').length,
        })
        setRecentOrders(orders.slice(0, 5))
      } catch {
        setStats({ totalOrders: 0, totalProducts: 0, totalRevenue: 0, pendingOrders: 0 })
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const statusColors = {
    Pending: { bg: '#fff3cd', color: '#856404' },
    Processing: { bg: '#cce5ff', color: '#004085' },
    Shipped: { bg: '#d4edda', color: '#155724' },
    Delivered: { bg: '#d1ecf1', color: '#0c5460' },
    Cancelled: { bg: '#f8d7da', color: '#721c24' },
    Refunded: { bg: '#e2e3e5', color: '#383d41' },
  }

  if (loading) return <LoadingSpinner />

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
          <span className="badge-flowra mb-2 d-inline-block">Admin Panel</span>
          <h1 className="text-white fw-bold display-6">Dashboard</h1>
          <p style={{ color: 'rgba(255,255,255,0.5)' }}>
            Welcome back! Here's what's happening.
          </p>
        </div>
      </div>

      <div className="container py-5">
        {/* Stats Cards */}
        <div className="row g-4 mb-5">
          {[
            {
              icon: '📦',
              label: 'Total Orders',
              value: stats.totalOrders,
              link: '/admin/orders',
              color: '#4361ee',
            },
            {
              icon: '🛍️',
              label: 'Total Products',
              value: stats.totalProducts,
              link: '/admin/products',
              color: '#e91e8c',
            },
            {
              icon: '💰',
              label: 'Total Revenue',
              value: `$${stats.totalRevenue.toFixed(2)}`,
              link: '/admin/orders',
              color: '#28a745',
            },
            {
              icon: '⏳',
              label: 'Pending Orders',
              value: stats.pendingOrders,
              link: '/admin/orders',
              color: '#f59e0b',
            },
          ].map((stat) => (
            <div key={stat.label} className="col-sm-6 col-xl-3">
              <Link
                to={stat.link}
                className="text-decoration-none"
              >
                <div
                  style={{
                    background: 'white',
                    borderRadius: '20px',
                    padding: '28px',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
                    transition: 'all 0.3s ease',
                    border: '1px solid transparent',
                    cursor: 'pointer',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-4px)'
                    e.currentTarget.style.boxShadow = '0 12px 32px rgba(0,0,0,0.12)'
                    e.currentTarget.style.borderColor = stat.color + '33'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)'
                    e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.06)'
                    e.currentTarget.style.borderColor = 'transparent'
                  }}
                >
                  <div className="d-flex justify-content-between align-items-start">
                    <div>
                      <p style={{ color: '#999', fontSize: '0.85rem', margin: '0 0 8px' }}>
                        {stat.label}
                      </p>
                      <h3 className="fw-bold mb-0" style={{ color: stat.color }}>
                        {stat.value}
                      </h3>
                    </div>
                    <div
                      style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '14px',
                        background: stat.color + '15',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.4rem',
                      }}
                    >
                      {stat.icon}
                    </div>
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </div>

        {/* Quick Links */}
        <div className="row g-4 mb-5">
          {[
            { icon: '🛍️', label: 'Manage Products', to: '/admin/products' },
            { icon: '📦', label: 'Manage Orders', to: '/admin/orders' },
            { icon: '🏷️', label: 'Manage Categories', to: '/admin/categories' },
            { icon: '🎟️', label: 'Manage Coupons', to: '/admin/coupons' },
          ].map((item) => (
            <div key={item.label} className="col-sm-6 col-lg-3">
              <Link
                to={item.to}
                className="text-decoration-none"
              >
                <div
                  style={{
                    background: 'white',
                    borderRadius: '16px',
                    padding: '20px',
                    boxShadow: '0 4px 16px rgba(0,0,0,0.05)',
                    transition: 'all 0.3s ease',
                    textAlign: 'center',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-3px)'
                    e.currentTarget.style.background = 'linear-gradient(135deg, #e91e8c11, #ff6db811)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)'
                    e.currentTarget.style.background = 'white'
                  }}
                >
                  <div style={{ fontSize: '2rem', marginBottom: '8px' }}>{item.icon}</div>
                  <p className="fw-semibold mb-0" style={{ color: '#1a1a1a', fontSize: '0.9rem' }}>
                    {item.label}
                  </p>
                </div>
              </Link>
            </div>
          ))}
        </div>

        {/* Recent Orders */}
        <div
          style={{
            background: 'white',
            borderRadius: '20px',
            padding: '28px',
            boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
          }}
        >
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h5 className="fw-bold mb-0">Recent Orders</h5>
            <Link
              to="/admin/orders"
              style={{ color: '#e91e8c', fontSize: '0.9rem', fontWeight: 500 }}
              className="text-decoration-none"
            >
              View All →
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p style={{ color: '#999', textAlign: 'center', padding: '20px' }}>
              No orders yet
            </p>
          ) : (
            <div className="table-responsive">
              <table className="table" style={{ fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #f0f0f0' }}>
                    <th style={{ color: '#999', fontWeight: 600, border: 'none' }}>Order</th>
                    <th style={{ color: '#999', fontWeight: 600, border: 'none' }}>Date</th>
                    <th style={{ color: '#999', fontWeight: 600, border: 'none' }}>Status</th>
                    <th style={{ color: '#999', fontWeight: 600, border: 'none' }}>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id} style={{ borderBottom: '1px solid #f5f5f5' }}>
                      <td style={{ border: 'none', padding: '12px 8px' }}>
                        <span className="fw-semibold">#{order.orderNumber}</span>
                      </td>
                      <td style={{ border: 'none', padding: '12px 8px', color: '#999' }}>
                        {new Date(order.createdAt).toLocaleDateString()}
                      </td>
                      <td style={{ border: 'none', padding: '12px 8px' }}>
                        <span
                          style={{
                            background: statusColors[order.status]?.bg || '#eee',
                            color: statusColors[order.status]?.color || '#666',
                            padding: '3px 12px',
                            borderRadius: '50px',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                          }}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td style={{ border: 'none', padding: '12px 8px' }}>
                        <span className="fw-bold" style={{ color: '#e91e8c' }}>
                          ${order.totalAmount?.toFixed(2)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard