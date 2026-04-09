import { useState, useEffect } from 'react'
import { couponsApi } from '../../api'
import useUiStore from '../../store/uiStore'
import LoadingSpinner from '../../components/LoadingSpinner'

function AdminCouponsPage() {
  const { addToast } = useUiStore()
  const [coupons, setCoupons] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editCoupon, setEditCoupon] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({
    code: '',
    discountType: 'Percentage',
    discountValue: '',
    minimumOrderAmount: '',
    maxDiscountAmount: '',
    expiresAt: '',
    usageLimit: '',
    isActive: true,
  })

  useEffect(() => {
    fetchCoupons()
  }, [])

  const fetchCoupons = async () => {
    setLoading(true)
    try {
      const res = await couponsApi.getAll()
      setCoupons(res.data || [])
    } catch {
      addToast('Failed to load coupons', 'error')
    } finally {
      setLoading(false)
    }
  }

  const openCreate = () => {
    setEditCoupon(null)
    setForm({
      code: '',
      discountType: 'Percentage',
      discountValue: '',
      minimumOrderAmount: '',
      maxDiscountAmount: '',
      expiresAt: '',
      usageLimit: '',
      isActive: true,
    })
    setShowModal(true)
  }

  const openEdit = (coupon) => {
    setEditCoupon(coupon)
    setForm({
      code: coupon.code,
      discountType: coupon.discountType === 0 ? 'Percentage' : 'Fixed',
      discountValue: coupon.discountValue,
      minimumOrderAmount: coupon.minimumOrderAmount || '',
      maxDiscountAmount: coupon.maxDiscountAmount || '',
      expiresAt: coupon.expiresAt?.split('T')[0] || '',
      usageLimit: coupon.usageLimit || '',
      isActive: coupon.isActive,
    })
    setShowModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const payload = {
        code: form.code,
        discountType: form.discountType === 'Percentage' ? 0 : 1,
        discountValue: parseFloat(form.discountValue),
        minimumOrderAmount: form.minimumOrderAmount ? parseFloat(form.minimumOrderAmount) : null,
        maxDiscountAmount: form.maxDiscountAmount ? parseFloat(form.maxDiscountAmount) : null,
        expiresAt: form.expiresAt ? new Date(form.expiresAt).toISOString() : null,
        usageLimit: form.usageLimit ? parseInt(form.usageLimit) : null,
        isActive: form.isActive,
      }
      if (editCoupon) {
        await couponsApi.update(editCoupon.id, payload)
        addToast('Coupon updated! ✅', 'success')
      } else {
        await couponsApi.create(payload)
        addToast('Coupon created! 🎉', 'success')
      }
      setShowModal(false)
      fetchCoupons()
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to save coupon', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this coupon?')) return
    try {
      await couponsApi.delete(id)
      addToast('Coupon deleted 🗑️', 'success')
      fetchCoupons()
    } catch {
      addToast('Failed to delete coupon', 'error')
    }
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
        <div className="container d-flex justify-content-between align-items-center">
          <div>
            <span className="badge-flowra mb-2 d-inline-block">Admin</span>
            <h1 className="text-white fw-bold display-6 mb-0">Coupons</h1>
            <p style={{ color: 'rgba(255,255,255,0.5)', margin: 0 }}>
              {coupons.length} coupons total
            </p>
          </div>
          <button onClick={openCreate} className="btn-flowra">
            + Add Coupon
          </button>
        </div>
      </div>

      <div className="container py-5">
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
                  {['Code', 'Type', 'Value', 'Min Order', 'Expiry', 'Usage', 'Status', 'Actions'].map((h) => (
                    <th
                      key={h}
                      style={{
                        color: '#999',
                        fontWeight: 600,
                        fontSize: '0.85rem',
                        padding: '16px 20px',
                        border: 'none',
                        borderBottom: '2px solid #f0f0f0',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {coupons.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      style={{
                        textAlign: 'center',
                        padding: '40px',
                        color: '#999',
                        border: 'none',
                      }}
                    >
                      No coupons yet. Create your first one!
                    </td>
                  </tr>
                ) : (
                  coupons.map((coupon) => (
                    <tr
                      key={coupon.id}
                      style={{ borderBottom: '1px solid #f5f5f5' }}
                    >
                      <td style={{ padding: '16px 20px', border: 'none' }}>
                        <span
                          style={{
                            background: 'var(--gradient-soft)',
                            color: '#e91e8c',
                            padding: '4px 12px',
                            borderRadius: '6px',
                            fontWeight: 700,
                            fontSize: '0.9rem',
                            letterSpacing: '1px',
                          }}
                        >
                          {coupon.code}
                        </span>
                      </td>
                      <td style={{ padding: '16px 20px', border: 'none', color: '#666', fontSize: '0.9rem' }}>
                        {coupon.discountType === 0 ? 'Percentage' : 'Fixed'}
                      </td>
                      <td style={{ padding: '16px 20px', border: 'none' }}>
                        <span className="fw-bold" style={{ color: '#28a745' }}>
                          {coupon.discountType === 0
                            ? `${coupon.discountValue}%`
                            : `$${coupon.discountValue}`}
                        </span>
                      </td>
                      <td style={{ padding: '16px 20px', border: 'none', color: '#666', fontSize: '0.9rem' }}>
                        {coupon.minimumOrderAmount ? `$${coupon.minimumOrderAmount}` : '—'}
                      </td>
                      <td style={{ padding: '16px 20px', border: 'none', color: '#666', fontSize: '0.85rem' }}>
                        {coupon.expiresAt
                          ? new Date(coupon.expiresAt).toLocaleDateString()
                          : '—'}
                      </td>
                      <td style={{ padding: '16px 20px', border: 'none', color: '#666', fontSize: '0.9rem' }}>
                        {coupon.usageCount || 0}
                        {coupon.usageLimit ? ` / ${coupon.usageLimit}` : ' / ∞'}
                      </td>
                      <td style={{ padding: '16px 20px', border: 'none' }}>
                        <span
                          style={{
                            background: coupon.isActive ? '#d4edda' : '#f8d7da',
                            color: coupon.isActive ? '#155724' : '#721c24',
                            padding: '3px 12px',
                            borderRadius: '50px',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                          }}
                        >
                          {coupon.isActive ? '✅ Active' : '❌ Inactive'}
                        </span>
                      </td>
                      <td style={{ padding: '16px 20px', border: 'none' }}>
                        <div className="d-flex gap-2">
                          <button
                            onClick={() => openEdit(coupon)}
                            style={{
                              background: 'rgba(233,30,140,0.1)',
                              border: 'none',
                              color: '#e91e8c',
                              borderRadius: '8px',
                              padding: '6px 14px',
                              fontSize: '0.85rem',
                              fontWeight: 600,
                              cursor: 'pointer',
                            }}
                          >
                            ✏️ Edit
                          </button>
                          <button
                            onClick={() => handleDelete(coupon.id)}
                            style={{
                              background: 'rgba(220,53,69,0.1)',
                              border: 'none',
                              color: '#dc3545',
                              borderRadius: '8px',
                              padding: '6px 14px',
                              fontSize: '0.85rem',
                              fontWeight: 600,
                              cursor: 'pointer',
                            }}
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.6)',
            backdropFilter: 'blur(8px)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
          onClick={(e) => e.target === e.currentTarget && setShowModal(false)}
        >
          <div
            style={{
              background: 'white',
              borderRadius: '24px',
              padding: '36px',
              width: '100%',
              maxWidth: '560px',
              maxHeight: '90vh',
              overflowY: 'auto',
              animation: 'fadeInUp 0.3s ease',
            }}
          >
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h5 className="fw-bold mb-0">
                {editCoupon ? '✏️ Edit Coupon' : '➕ New Coupon'}
              </h5>
              <button
                onClick={() => setShowModal(false)}
                style={{
                  background: '#f5f5f5',
                  border: 'none',
                  borderRadius: '50%',
                  width: '36px',
                  height: '36px',
                  cursor: 'pointer',
                  fontSize: '1rem',
                }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label fw-semibold">Coupon Code</label>
                <input
                  type="text"
                  className="form-control"
                  style={{ borderRadius: '10px', letterSpacing: '1px', textTransform: 'uppercase' }}
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                  placeholder="e.g. SAVE20"
                  required
                />
              </div>

              <div className="row g-3 mb-3">
                <div className="col-6">
                  <label className="form-label fw-semibold">Discount Type</label>
                  <select
                    className="form-select"
                    style={{ borderRadius: '10px' }}
                    value={form.discountType}
                    onChange={(e) => setForm({ ...form, discountType: e.target.value })}
                  >
                    <option value="Percentage">Percentage (%)</option>
                    <option value="Fixed">Fixed ($)</option>
                  </select>
                </div>
                <div className="col-6">
                  <label className="form-label fw-semibold">
                    Value {form.discountType === 'Percentage' ? '(%)' : '($)'}
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    className="form-control"
                    style={{ borderRadius: '10px' }}
                    value={form.discountValue}
                    onChange={(e) => setForm({ ...form, discountValue: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="row g-3 mb-3">
                <div className="col-6">
                  <label className="form-label fw-semibold">
                    Min Order ($) <span style={{ color: '#999', fontWeight: 400 }}>(optional)</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    className="form-control"
                    style={{ borderRadius: '10px' }}
                    value={form.minimumOrderAmount}
                    onChange={(e) => setForm({ ...form, minimumOrderAmount: e.target.value })}
                  />
                </div>
                <div className="col-6">
                  <label className="form-label fw-semibold">
                    Max Discount ($) <span style={{ color: '#999', fontWeight: 400 }}>(optional)</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    className="form-control"
                    style={{ borderRadius: '10px' }}
                    value={form.maxDiscountAmount}
                    onChange={(e) => setForm({ ...form, maxDiscountAmount: e.target.value })}
                  />
                </div>
              </div>

              <div className="row g-3 mb-3">
                <div className="col-6">
                  <label className="form-label fw-semibold">Expiry Date</label>
                  <input
                    type="date"
                    className="form-control"
                    style={{ borderRadius: '10px' }}
                    value={form.expiresAt}
                    onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
                    required
                  />
                </div>
                <div className="col-6">
                  <label className="form-label fw-semibold">
                    Usage Limit <span style={{ color: '#999', fontWeight: 400 }}>(optional)</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    className="form-control"
                    style={{ borderRadius: '10px' }}
                    value={form.usageLimit}
                    onChange={(e) => setForm({ ...form, usageLimit: e.target.value })}
                    placeholder="Unlimited"
                  />
                </div>
              </div>

              <div className="mb-4">
                <div className="form-check">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    id="isActive"
                    checked={form.isActive}
                    onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  />
                  <label className="form-check-label fw-semibold" htmlFor="isActive">
                    ✅ Active
                  </label>
                </div>
              </div>

              <div className="d-flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn-flowra-outline flex-grow-1"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-flowra flex-grow-1"
                  disabled={submitting}
                >
                  {submitting ? 'Saving...' : editCoupon ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminCouponsPage