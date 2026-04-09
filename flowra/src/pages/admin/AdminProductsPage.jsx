import { useState, useEffect } from 'react'
import { productsApi, categoriesApi } from '../../api'
import useUiStore from '../../store/uiStore'
import LoadingSpinner from '../../components/LoadingSpinner'

function AdminProductsPage() {
  const { addToast } = useUiStore()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [showVariantModal, setShowVariantModal] = useState(false)
  const [editProduct, setEditProduct] = useState(null)
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [productVariants, setProductVariants] = useState([])
  const [submitting, setSubmitting] = useState(false)
  const [variantSubmitting, setVariantSubmitting] = useState(false)
  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '',
    categoryId: '',
    isFeatured: false,
    mainImageUrl: '',
  })
  const [variantForm, setVariantForm] = useState({
    sku: '',
    size: '',
    scent: '',
    stockQuantity: '',
    priceOverride: '',
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    try {
      const [productsRes, categoriesRes] = await Promise.all([
        productsApi.getAll({ pageSize: 100 }),
        categoriesApi.getAll(),
      ])
      setProducts(productsRes.data?.items || [])
      setCategories(categoriesRes.data || [])
    } catch {
      addToast('Failed to load data', 'error')
    } finally {
      setLoading(false)
    }
  }

  const openCreate = () => {
    setEditProduct(null)
    setForm({ name: '', description: '', price: '', categoryId: '', isFeatured: false, mainImageUrl: '' })
    setShowModal(true)
  }

  const openEdit = async (product) => {
    setEditProduct(product)
    setShowModal(true)
    try {
      const res = await productsApi.getById(product.id)
      const p = res.data?.value || res.data
      setForm({
        name: p.name || '',
        description: p.description || '',
        price: p.basePrice || '',
        categoryId: p.categoryId || '',
        isFeatured: p.isFeatured || false,
        mainImageUrl: p.mainImageUrl || '',
      })
    } catch {
      addToast('Failed to load product details', 'error')
    }
  }

  const openVariants = async (product) => {
    setSelectedProduct(product)
    setVariantForm({ sku: '', size: '', scent: '', stockQuantity: '', priceOverride: '' })
    try {
      const res = await productsApi.getById(product.id)
      const p = res.data?.value || res.data
      setProductVariants(p.variants || [])
    } catch {
      addToast('Failed to load variants', 'error')
    }
    setShowVariantModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const payload = {
        name: form.name,
        description: form.description,
        basePrice: parseFloat(form.price),
        categoryId: parseInt(form.categoryId),
        isFeatured: form.isFeatured,
        mainImageUrl: form.mainImageUrl || null,
        isActive: true,
      }
      if (editProduct) {
        await productsApi.update(editProduct.id, payload)
        addToast('Product updated! ✅', 'success')
      } else {
        const res = await productsApi.create(payload)
        addToast('Product created! 🎉 Now add variants.', 'success')
        const newProduct = res.data?.value || res.data
        setShowModal(false)
        fetchData()
        if (newProduct?.id) {
          setTimeout(() => openVariants(newProduct), 500)
        }
        return
      }
      setShowModal(false)
      fetchData()
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to save product', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const handleAddVariant = async (e) => {
    e.preventDefault()
    setVariantSubmitting(true)
    try {
      const payload = {
        sku: variantForm.sku,
        size: variantForm.size || null,
        scent: variantForm.scent || null,
        stockQuantity: parseInt(variantForm.stockQuantity),
        priceOverride: variantForm.priceOverride ? parseFloat(variantForm.priceOverride) : null,
        isActive: true,
      }
      await productsApi.addVariant(selectedProduct.id, payload)
      addToast('Variant added! ✅', 'success')
      setVariantForm({ sku: '', size: '', scent: '', stockQuantity: '', priceOverride: '' })
      const res = await productsApi.getById(selectedProduct.id)
      const p = res.data?.value || res.data
      setProductVariants(p.variants || [])
      fetchData()
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to add variant', 'error')
    } finally {
      setVariantSubmitting(false)
    }
  }

  const handleDeleteVariant = async (variantId) => {
    if (!window.confirm('Delete this variant?')) return
    try {
      await productsApi.deleteVariant(selectedProduct.id, variantId)
      addToast('Variant deleted 🗑️', 'success')
      setProductVariants(productVariants.filter(v => v.id !== variantId))
      fetchData()
    } catch {
      addToast('Failed to delete variant', 'error')
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return
    try {
      await productsApi.delete(id)
      addToast('Product deleted 🗑️', 'success')
      fetchData()
    } catch {
      addToast('Failed to delete product', 'error')
    }
  }

  if (loading) return <LoadingSpinner />

  return (
    <div style={{ background: '#fafafa', minHeight: '100vh' }}>
      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg, #0f0f0f, #1a0a12)', padding: '50px 0 35px' }}>
        <div className="container d-flex justify-content-between align-items-center">
          <div>
            <span className="badge-flowra mb-2 d-inline-block">Admin</span>
            <h1 className="text-white fw-bold display-6 mb-0">Products</h1>
            <p style={{ color: 'rgba(255,255,255,0.5)', margin: 0 }}>{products.length} products total</p>
          </div>
          <button onClick={openCreate} className="btn-flowra">+ Add Product</button>
        </div>
      </div>

      <div className="container py-5">
        <div style={{ background: 'white', borderRadius: '20px', boxShadow: '0 4px 20px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
          <div className="table-responsive">
            <table className="table mb-0">
              <thead style={{ background: '#fafafa' }}>
                <tr>
                  {['Product', 'Category', 'Price', 'Stock', 'Featured', 'Actions'].map((h) => (
                    <th key={h} style={{ color: '#999', fontWeight: 600, fontSize: '0.85rem', padding: '16px 20px', border: 'none', borderBottom: '2px solid #f0f0f0' }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id} style={{ borderBottom: '1px solid #f5f5f5' }}>
                    <td style={{ padding: '16px 20px', border: 'none' }}>
                      <div className="d-flex align-items-center gap-3">
                        <div style={{ width: '48px', height: '48px', borderRadius: '10px', overflow: 'hidden', background: '#f5f5f5', flexShrink: 0 }}>
                          <img src={product.mainImageUrl || 'https://placehold.co/48x48?text=🌸'} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        </div>
                        <div>
                          <p className="fw-semibold mb-0" style={{ fontSize: '0.9rem' }}>{product.name}</p>
                          <p style={{ color: '#999', fontSize: '0.8rem', margin: 0 }}>/{product.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '16px 20px', border: 'none', color: '#666', fontSize: '0.9rem' }}>{product.categoryName}</td>
                    <td style={{ padding: '16px 20px', border: 'none' }}>
                      <span className="fw-bold" style={{ color: '#e91e8c' }}>${product.basePrice?.toFixed(2)}</span>
                    </td>
                    <td style={{ padding: '16px 20px', border: 'none' }}>
                      <span style={{
                        background: product.totalStock > 0 ? '#d4edda' : '#f8d7da',
                        color: product.totalStock > 0 ? '#155724' : '#721c24',
                        padding: '3px 10px', borderRadius: '50px', fontSize: '0.8rem', fontWeight: 600
                      }}>
                        {product.totalStock > 0 ? `${product.totalStock} in stock` : 'Out of Stock'}
                      </span>
                    </td>
                    <td style={{ padding: '16px 20px', border: 'none' }}>
                      {product.isFeatured ? <span className="badge-flowra">⭐ Yes</span> : <span style={{ color: '#ccc', fontSize: '0.85rem' }}>No</span>}
                    </td>
                    <td style={{ padding: '16px 20px', border: 'none' }}>
                      <div className="d-flex gap-2 flex-wrap">
                        <button onClick={() => openEdit(product)} style={{ background: 'rgba(233,30,140,0.1)', border: 'none', color: '#e91e8c', borderRadius: '8px', padding: '6px 12px', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}>
                          ✏️ Edit
                        </button>
                        <button onClick={() => openVariants(product)} style={{ background: 'rgba(67,97,238,0.1)', border: 'none', color: '#4361ee', borderRadius: '8px', padding: '6px 12px', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}>
                          📦 Variants
                        </button>
                        <button onClick={() => handleDelete(product.id)} style={{ background: 'rgba(220,53,69,0.1)', border: 'none', color: '#dc3545', borderRadius: '8px', padding: '6px 12px', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}>
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Product Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}
          onClick={(e) => e.target === e.currentTarget && setShowModal(false)}>
          <div style={{ background: 'white', borderRadius: '24px', padding: '36px', width: '100%', maxWidth: '560px', maxHeight: '90vh', overflowY: 'auto', animation: 'fadeInUp 0.3s ease' }}>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h5 className="fw-bold mb-0">{editProduct ? '✏️ Edit Product' : '➕ New Product'}</h5>
              <button onClick={() => setShowModal(false)} style={{ background: '#f5f5f5', border: 'none', borderRadius: '50%', width: '36px', height: '36px', cursor: 'pointer' }}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label fw-semibold">Product Name</label>
                <input type="text" className="form-control" style={{ borderRadius: '10px' }} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold">Description</label>
                <textarea className="form-control" style={{ borderRadius: '10px', resize: 'none' }} rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
              </div>
              <div className="row g-3 mb-3">
                <div className="col-6">
                  <label className="form-label fw-semibold">Price ($)</label>
                  <input type="number" step="0.01" min="0" className="form-control" style={{ borderRadius: '10px' }} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
                </div>
                <div className="col-6">
                  <label className="form-label fw-semibold">Category</label>
                  <select className="form-select" style={{ borderRadius: '10px' }} value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} required>
                    <option value="">Select...</option>
                    {categories.map((cat) => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="mb-3">
                <label className="form-label fw-semibold">🖼️ Image URL</label>
                <input type="url" className="form-control" style={{ borderRadius: '10px' }} placeholder="https://example.com/image.jpg" value={form.mainImageUrl} onChange={(e) => setForm({ ...form, mainImageUrl: e.target.value })} />
                {form.mainImageUrl && (
                  <div className="mt-2">
                    <img src={form.mainImageUrl} alt="Preview" onError={(e) => e.target.style.display = 'none'} onLoad={(e) => e.target.style.display = 'block'} style={{ display: 'none', width: '100%', maxHeight: '150px', objectFit: 'cover', borderRadius: '10px', border: '1px solid #eee' }} />
                  </div>
                )}
              </div>
              <div className="mb-4">
                <div className="form-check">
                  <input type="checkbox" className="form-check-input" id="isFeatured" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} />
                  <label className="form-check-label fw-semibold" htmlFor="isFeatured">⭐ Featured Product</label>
                </div>
              </div>
              <div className="d-flex gap-3">
                <button type="button" onClick={() => setShowModal(false)} className="btn-flowra-outline flex-grow-1">Cancel</button>
                <button type="submit" className="btn-flowra flex-grow-1" disabled={submitting}>
                  {submitting ? 'Saving...' : editProduct ? 'Update' : 'Create & Add Variants →'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Variants Modal */}
      {showVariantModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}
          onClick={(e) => e.target === e.currentTarget && setShowVariantModal(false)}>
          <div style={{ background: 'white', borderRadius: '24px', padding: '36px', width: '100%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto', animation: 'fadeInUp 0.3s ease' }}>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div>
                <h5 className="fw-bold mb-0">📦 Variants</h5>
                <p style={{ color: '#999', fontSize: '0.85rem', margin: 0 }}>{selectedProduct?.name}</p>
              </div>
              <button onClick={() => setShowVariantModal(false)} style={{ background: '#f5f5f5', border: 'none', borderRadius: '50%', width: '36px', height: '36px', cursor: 'pointer' }}>✕</button>
            </div>

            {/* Existing Variants */}
            {productVariants.length > 0 && (
              <div className="mb-4">
                <h6 className="fw-bold mb-3">Current Variants</h6>
                <div className="d-flex flex-column gap-2">
                  {productVariants.map((variant) => (
                    <div key={variant.id} style={{ background: '#fafafa', borderRadius: '12px', padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <span className="fw-semibold" style={{ fontSize: '0.9rem' }}>
                          {variant.size && `${variant.size}`}{variant.scent && ` · ${variant.scent}`}
                        </span>
                        <span style={{ color: '#999', fontSize: '0.8rem', marginLeft: '8px' }}>SKU: {variant.sku}</span>
                        <span style={{
                          marginLeft: '8px',
                          background: variant.stockQuantity > 0 ? '#d4edda' : '#f8d7da',
                          color: variant.stockQuantity > 0 ? '#155724' : '#721c24',
                          padding: '2px 8px', borderRadius: '50px', fontSize: '0.75rem', fontWeight: 600
                        }}>
                          {variant.stockQuantity} in stock
                        </span>
                      </div>
                      <button onClick={() => handleDeleteVariant(variant.id)} style={{ background: 'rgba(220,53,69,0.1)', border: 'none', color: '#dc3545', borderRadius: '8px', padding: '4px 10px', fontSize: '0.8rem', cursor: 'pointer' }}>
                        🗑️
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Add Variant Form */}
            <div style={{ borderTop: productVariants.length > 0 ? '1px solid #f0f0f0' : 'none', paddingTop: productVariants.length > 0 ? '20px' : '0' }}>
              <h6 className="fw-bold mb-3">➕ Add New Variant</h6>
              <form onSubmit={handleAddVariant}>
                <div className="row g-3 mb-3">
                  <div className="col-6">
                    <label className="form-label fw-semibold">SKU <span style={{ color: '#e91e8c' }}>*</span></label>
                    <input type="text" className="form-control" style={{ borderRadius: '10px' }} placeholder="e.g. PROD-001" value={variantForm.sku} onChange={(e) => setVariantForm({ ...variantForm, sku: e.target.value })} required />
                  </div>
                  <div className="col-6">
                    <label className="form-label fw-semibold">Stock Quantity <span style={{ color: '#e91e8c' }}>*</span></label>
                    <input type="number" min="0" className="form-control" style={{ borderRadius: '10px' }} placeholder="e.g. 100" value={variantForm.stockQuantity} onChange={(e) => setVariantForm({ ...variantForm, stockQuantity: e.target.value })} required />
                  </div>
                </div>
                <div className="row g-3 mb-3">
                  <div className="col-6">
                    <label className="form-label fw-semibold">Size <span style={{ color: '#999', fontWeight: 400 }}>(optional)</span></label>
                    <input type="text" className="form-control" style={{ borderRadius: '10px' }} placeholder="e.g. 50ml, 100g" value={variantForm.size} onChange={(e) => setVariantForm({ ...variantForm, size: e.target.value })} />
                  </div>
                  <div className="col-6">
                    <label className="form-label fw-semibold">Scent <span style={{ color: '#999', fontWeight: 400 }}>(optional)</span></label>
                    <input type="text" className="form-control" style={{ borderRadius: '10px' }} placeholder="e.g. Rose, Vanilla" value={variantForm.scent} onChange={(e) => setVariantForm({ ...variantForm, scent: e.target.value })} />
                  </div>
                </div>
                <div className="mb-4">
                  <label className="form-label fw-semibold">Price Override ($) <span style={{ color: '#999', fontWeight: 400 }}>(optional)</span></label>
                  <input type="number" step="0.01" min="0" className="form-control" style={{ borderRadius: '10px' }} placeholder="Leave empty to use base price" value={variantForm.priceOverride} onChange={(e) => setVariantForm({ ...variantForm, priceOverride: e.target.value })} />
                </div>
                <div className="d-flex gap-3">
                  <button type="button" onClick={() => setShowVariantModal(false)} className="btn-flowra-outline flex-grow-1">Done</button>
                  <button type="submit" className="btn-flowra flex-grow-1" disabled={variantSubmitting}>
                    {variantSubmitting ? 'Adding...' : '+ Add Variant'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminProductsPage