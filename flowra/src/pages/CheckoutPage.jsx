import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { ordersApi } from '../api'
import useUiStore from '../store/uiStore'
import useCartStore from '../store/cartStore'

function CheckoutPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { addToast } = useUiStore()
  const { clearCart } = useCartStore()

  const { couponCode, total } = location.state || {}

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'Egypt',
    notes: '',
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!location.state) {
      navigate('/cart')
    }
  }, [location.state, navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await ordersApi.create({
        shippingAddress: {
          fullName: form.fullName,
          phone: form.phone,
          street: form.street,
          city: form.city,
          state: form.state || null,
          zipCode: form.zipCode || null,
          country: form.country,
        },
        couponCode: couponCode || null,
        notes: form.notes || null,
      })
      clearCart()
      addToast('Order placed successfully! 🎉', 'success')
      navigate(`/orders/${res.data.id}`)
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to place order', 'error')
    } finally {
      setLoading(false)
    }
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
          <h1 className="text-white fw-bold display-6">Checkout</h1>
          <p style={{ color: 'rgba(255,255,255,0.5)' }}>Complete your order</p>
        </div>
      </div>

      <div className="container py-5">
        <div className="row g-4 justify-content-center">
          <div className="col-lg-7">
            <div
              style={{
                background: 'white',
                borderRadius: '20px',
                padding: '36px',
                boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
              }}
            >
              {/* Progress */}
              <div className="d-flex align-items-center gap-2 mb-5">
                {['Cart', 'Shipping', 'Confirm'].map((step, i) => (
                  <div key={step} className="d-flex align-items-center gap-2">
                    <div
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        background: i <= 1 ? 'var(--gradient)' : '#eee',
                        color: i <= 1 ? 'white' : '#999',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        fontSize: '0.85rem',
                      }}
                    >
                      {i < 1 ? '✓' : i + 1}
                    </div>
                    <span
                      style={{
                        fontWeight: i === 1 ? 700 : 400,
                        color: i === 1 ? '#1a1a1a' : '#999',
                        fontSize: '0.9rem',
                      }}
                    >
                      {step}
                    </span>
                    {i < 2 && (
                      <div
                        style={{
                          flex: 1,
                          height: '2px',
                          background: i < 1 ? 'var(--gradient)' : '#eee',
                          minWidth: '40px',
                        }}
                      />
                    )}
                  </div>
                ))}
              </div>

              <h5 className="fw-bold mb-4">📦 Shipping Address</h5>

              <form onSubmit={handleSubmit}>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label fw-semibold">Full Name</label>
                    <input
                      type="text"
                      className="form-control"
                      style={{ borderRadius: '10px' }}
                      value={form.fullName}
                      onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold">Phone</label>
                    <input
                      type="tel"
                      className="form-control"
                      style={{ borderRadius: '10px' }}
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label fw-semibold">Street Address</label>
                    <input
                      type="text"
                      className="form-control"
                      style={{ borderRadius: '10px' }}
                      value={form.street}
                      onChange={(e) => setForm({ ...form, street: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold">City</label>
                    <input
                      type="text"
                      className="form-control"
                      style={{ borderRadius: '10px' }}
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label fw-semibold">State</label>
                    <input
                      type="text"
                      className="form-control"
                      style={{ borderRadius: '10px' }}
                      value={form.state}
                      onChange={(e) => setForm({ ...form, state: e.target.value })}
                    />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label fw-semibold">ZIP Code</label>
                    <input
                      type="text"
                      className="form-control"
                      style={{ borderRadius: '10px' }}
                      value={form.zipCode}
                      onChange={(e) => setForm({ ...form, zipCode: e.target.value })}
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label fw-semibold">Country</label>
                    <select
                      className="form-select"
                      style={{ borderRadius: '10px' }}
                      value={form.country}
                      onChange={(e) => setForm({ ...form, country: e.target.value })}
                    >
                      <option>Egypt</option>
                      <option>Saudi Arabia</option>
                      <option>UAE</option>
                      <option>Kuwait</option>
                      <option>Jordan</option>
                      <option>Lebanon</option>
                      <option>United States</option>
                      <option>United Kingdom</option>
                    </select>
                  </div>
                  <div className="col-12">
                    <label className="form-label fw-semibold">
                      Order Notes{' '}
                      <span style={{ color: '#999', fontWeight: 400 }}>(optional)</span>
                    </label>
                    <textarea
                      className="form-control"
                      style={{ borderRadius: '10px', resize: 'none' }}
                      rows={3}
                      placeholder="Any special instructions..."
                      value={form.notes}
                      onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    />
                  </div>
                </div>

                {/* Order Total */}
                {total && (
                  <div
                    className="d-flex justify-content-between align-items-center mt-4 p-4"
                    style={{
                      background: 'var(--gradient-soft)',
                      borderRadius: '14px',
                    }}
                  >
                    <span className="fw-bold fs-5">Order Total</span>
                    <span className="fw-bold fs-4" style={{ color: '#e91e8c' }}>
                      ${total?.toFixed(2)}
                    </span>
                  </div>
                )}

                <button
                  type="submit"
                  className="btn-flowra w-100 mt-4"
                  style={{ padding: '15px', fontSize: '1.05rem' }}
                  disabled={loading}
                >
                  {loading ? 'Placing Order...' : '✅ Place Order'}
                </button>

                <p
                  style={{
                    color: '#999',
                    fontSize: '0.8rem',
                    textAlign: 'center',
                    marginTop: '12px',
                  }}
                >
                  🔒 Your payment information is secure and encrypted
                </p>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CheckoutPage