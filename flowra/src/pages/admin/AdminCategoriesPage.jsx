import { useState, useEffect } from 'react'
import { categoriesApi } from '../../api'
import useUiStore from '../../store/uiStore'
import LoadingSpinner from '../../components/LoadingSpinner'

function AdminCategoriesPage() {
  const { addToast } = useUiStore()
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editCategory, setEditCategory] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({ name: '', description: '', parentId: '' })

  useEffect(() => {
    fetchCategories()
  }, [])

  const fetchCategories = async () => {
    setLoading(true)
    try {
      const res = await categoriesApi.getAll()
      setCategories(res.data || [])
    } catch {
      addToast('Failed to load categories', 'error')
    } finally {
      setLoading(false)
    }
  }

  const openCreate = () => {
    setEditCategory(null)
    setForm({ name: '', description: '', parentId: '' })
    setShowModal(true)
  }

  const openEdit = (category) => {
    setEditCategory(category)
    setForm({
      name: category.name,
      description: category.description || '',
      parentId: category.parentId || '',
    })
    setShowModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const payload = {
        ...form,
        parentId: form.parentId || null,
      }
      if (editCategory) {
        await categoriesApi.update(editCategory.id, payload)
        addToast('Category updated! ✅', 'success')
      } else {
        await categoriesApi.create(payload)
        addToast('Category created! 🎉', 'success')
      }
      setShowModal(false)
      fetchCategories()
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to save category', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category?')) return
    try {
      await categoriesApi.delete(id)
      addToast('Category deleted 🗑️', 'success')
      fetchCategories()
    } catch {
      addToast('Failed to delete category', 'error')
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
            <h1 className="text-white fw-bold display-6 mb-0">Categories</h1>
            <p style={{ color: 'rgba(255,255,255,0.5)', margin: 0 }}>
              {categories.length} categories total
            </p>
          </div>
          <button onClick={openCreate} className="btn-flowra">
            + Add Category
          </button>
        </div>
      </div>

      <div className="container py-5">
        <div className="row g-4">
          {categories.length === 0 ? (
            <div className="col-12 text-center py-5">
              <p style={{ color: '#999' }}>No categories yet. Create your first one!</p>
            </div>
          ) : (
            categories.map((category) => (
              <div key={category.id} className="col-md-6 col-lg-4">
                <div
                  style={{
                    background: 'white',
                    borderRadius: '16px',
                    padding: '24px',
                    boxShadow: '0 4px 16px rgba(0,0,0,0.05)',
                    transition: 'all 0.3s ease',
                    border: '1px solid transparent',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-4px)'
                    e.currentTarget.style.boxShadow = '0 12px 32px rgba(233,30,140,0.1)'
                    e.currentTarget.style.borderColor = 'rgba(233,30,140,0.2)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)'
                    e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.05)'
                    e.currentTarget.style.borderColor = 'transparent'
                  }}
                >
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <div
                      style={{
                        width: '48px',
                        height: '48px',
                        background: 'var(--gradient-soft)',
                        borderRadius: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.4rem',
                      }}
                    >
                      🏷️
                    </div>
                    <div className="d-flex gap-2">
                      <button
                        onClick={() => openEdit(category)}
                        style={{
                          background: 'rgba(233,30,140,0.1)',
                          border: 'none',
                          color: '#e91e8c',
                          borderRadius: '8px',
                          padding: '6px 12px',
                          fontSize: '0.8rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        ✏️ Edit
                      </button>
                      <button
                        onClick={() => handleDelete(category.id)}
                        style={{
                          background: 'rgba(220,53,69,0.1)',
                          border: 'none',
                          color: '#dc3545',
                          borderRadius: '8px',
                          padding: '6px 12px',
                          fontSize: '0.8rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        🗑️
                      </button>
                    </div>
                  </div>

                  <h6 className="fw-bold mb-1">{category.name}</h6>
                  <p style={{ color: '#999', fontSize: '0.85rem', margin: '0 0 8px' }}>
                    {category.description || 'No description'}
                  </p>
                  <p style={{ color: '#ccc', fontSize: '0.8rem', margin: 0 }}>
                    /{category.slug}
                  </p>
                  {category.parentId && (
                    <span
                      style={{
                        background: 'var(--gradient-soft)',
                        color: '#e91e8c',
                        padding: '2px 10px',
                        borderRadius: '50px',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        marginTop: '8px',
                        display: 'inline-block',
                      }}
                    >
                      Subcategory
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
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
              maxWidth: '480px',
              animation: 'fadeInUp 0.3s ease',
            }}
          >
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h5 className="fw-bold mb-0">
                {editCategory ? '✏️ Edit Category' : '➕ New Category'}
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
                <label className="form-label fw-semibold">Category Name</label>
                <input
                  type="text"
                  className="form-control"
                  style={{ borderRadius: '10px' }}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold">Description</label>
                <textarea
                  className="form-control"
                  style={{ borderRadius: '10px', resize: 'none' }}
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
              <div className="mb-4">
                <label className="form-label fw-semibold">
                  Parent Category <span style={{ color: '#999', fontWeight: 400 }}>(optional)</span>
                </label>
                <select
                  className="form-select"
                  style={{ borderRadius: '10px' }}
                  value={form.parentId}
                  onChange={(e) => setForm({ ...form, parentId: e.target.value })}
                >
                  <option value="">None (Top Level)</option>
                  {categories
                    .filter((c) => c.id !== editCategory?.id)
                    .map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                </select>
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
                  {submitting ? 'Saving...' : editCategory ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminCategoriesPage