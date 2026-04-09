import { useState, useEffect } from 'react'
import { ordersApi } from '../../api'
import useUiStore from '../../store/uiStore'
import LoadingSpinner from '../../components/LoadingSpinner'

const statusMap = {
  0: 'Pending',
  1: 'Processing',
  2: 'Shipped',
  3: 'Delivered',
  4: 'Cancelled',
  5: 'Refunded',
}

const statusColors = {
  Pending: { bg: '#fff3cd', color: '#856404' },
  Processing: { bg: '#cce5ff', color: '#004085' },
  Shipped: { bg: '#d4edda', color: '#155724' },
  Delivered: { bg: '#d1ecf1', color: '#0c5460' },
  Cancelled: { bg: '#f8d7da', color: '#721c24' },
  Refunded: { bg: '#e2e3e5', color: '#383d41' },
}

const allStatuses = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled', 'Refunded']

function AdminOrdersPage() {
  const { addToast } = useUiStore()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState(null)
  const [filterStatus, setFilterStatus] = useState('All')

  useEffect(() => {
    ordersApi.getAll()
      .then((res) => setOrders(res.data?.items || res.data || []))
      .catch(() => addToast('Failed to load orders', 'error'))
      .finally(() => setLoading(false))
  }, [])

  const handleStatusChange = async (orderId, status) => {
    const statusInt = parseInt(status)
    setUpdatingId(orderId)
    try {
      await ordersApi.updateStatus(orderId, statusInt)
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: statusInt } : o))
      )
      addToast(`Order status updated to ${statusMap[statusInt]} ✅`, 'success')
    } catch {
      addToast('Failed to update status', 'error')
    } finally {
      setUpdatingId(null)
    }
  }

  const filtered = filterStatus === 'All'
    ? orders
    : orders.filter((o) => statusMap[o.status] === filterStatus)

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
          <span className="badge-flowra mb-2 d-inline-block">Admin</span>
          <h1 className="text-white fw-bold display-6 mb-0">Orders</h1>
          <p style={{ color: 'rgba(255,255,255,0.5)', margin: 0 }}>
            {orders.length} orders total
          </p>
        </div>
      </div>

      <div className="container py-5">
        {/* Filter Tabs */}
        <div className="d-flex gap-2 flex-wrap mb-4">
          {['All', ...allStatuses].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              style={{
                background: filterStatus === status ? 'var(--gradient)' : 'white',
                color: filterStatus === status ? 'white' : '#666',
                border: filterStatus === status ? 'none' : '1px solid #eee',
                borderRadius: '50px',
                padding: '7px 18px',
                fontSize: '0.85rem',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                boxShadow: filterStatus === status
                  ? '0 4px 12px rgba(233,30,140,0.3)'
                  : 'none',
              }}
            >
              {status}
              {status !== 'All' && (
                <span style={{ marginLeft: '6px', opacity: 0.8 }}>
                  ({orders.filter((o) => statusMap[o.status] === status).length})
                </span>
              )}
            </button>
          ))}
        </div>

        <div
          style={{
            background: 'white',
            borderRadius: '20px',
            boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
            overflow: 'hidden',
          }}
        >
          <div className="table-responsive">
            <table className="table mb-0">
              <thead style={{ background: '#fafafa' }}>
                <tr>
                  {['Order', 'Date', 'Items', 'Total', 'Status', 'Update'].map((h) => (
                    <th
                      key={h}
                      style={{
                        color: '#999',
                        fontWeight: 600,
                        fontSize: '0.85rem',
                        padding: '16px 20px',
                        border: 'none',
                        borderBottom: '2px solid #f0f0f0',
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      style={{
                        textAlign: 'center',
                        padding: '40px',
                        color: '#999',
                        border: 'none',
                      }}
                    >
                      No orders found
                    </td>
                  </tr>
                ) : (
                  filtered.map((order) => (
                    <tr
                      key={order.id}
                      style={{
                        borderBottom: '1px solid #f5f5f5',
                        opacity: updatingId === order.id ? 0.5 : 1,
                        transition: 'opacity 0.3s',
                      }}
                    >
                      <td style={{ padding: '16px 20px', border: 'none' }}>
                        <span className="fw-bold">#{order.orderNumber}</span>
                      </td>
                      <td style={{ padding: '16px 20px', border: 'none', color: '#999', fontSize: '0.85rem' }}>
                        {new Date(order.createdAt).toLocaleDateString()}
                      </td>
                      <td style={{ padding: '16px 20px', border: 'none', color: '#666', fontSize: '0.9rem' }}>
                        {order.itemCount} item{order.itemCount !== 1 ? 's' : ''}
                      </td>
                      <td style={{ padding: '16px 20px', border: 'none' }}>
                        <span className="fw-bold" style={{ color: '#e91e8c' }}>
                          ${order.totalAmount?.toFixed(2)}
                        </span>
                      </td>
                      <td style={{ padding: '16px 20px', border: 'none' }}>
                        <span
                          style={{
                            background: statusColors[statusMap[order.status]]?.bg || '#eee',
                            color: statusColors[statusMap[order.status]]?.color || '#666',
                            padding: '4px 12px',
                            borderRadius: '50px',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                          }}
                        >
                          {statusMap[order.status]}
                        </span>
                      </td>
                      <td style={{ padding: '16px 20px', border: 'none' }}>
                        <select
                          value={order.status}
                          onChange={(e) => handleStatusChange(order.id, e.target.value)}
                          disabled={updatingId === order.id}
                          style={{
                            border: '1px solid #eee',
                            borderRadius: '8px',
                            padding: '6px 12px',
                            fontSize: '0.85rem',
                            cursor: 'pointer',
                            outline: 'none',
                            background: 'white',
                          }}
                        >
                          {allStatuses.map((s, i) => (
                            <option key={s} value={i}>{s}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminOrdersPage