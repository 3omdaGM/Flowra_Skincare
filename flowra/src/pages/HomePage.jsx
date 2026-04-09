import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { productsApi } from '../api'
import ProductCard from '../components/ProductCard'
import LoadingSpinner from '../components/LoadingSpinner'

function HomePage() {
  const { t } = useTranslation()
  const [featured, setFeatured] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const res = await productsApi.getFeatured()
        setFeatured(res.data)
      } catch {
        setFeatured([])
      } finally {
        setLoading(false)
      }
    }
    fetchFeatured()
  }, [])

  return (
    <div>
      {/* Hero Section */}
      <section className="hero-section" style={{ marginTop: '-80px', paddingTop: '80px' }}>
        <div className="container position-relative" style={{ zIndex: 2 }}>
          <div className="row align-items-center min-vh-75">
            <div className="col-lg-6">
              <div className="animate-fadeInUp">
                <span className="badge-flowra mb-3 d-inline-block">
                  ✨ Premium Skincare
                </span>
                <h1
                  className="display-3 fw-bold text-white mb-4"
                  style={{ lineHeight: 1.2 }}
                >
                  {t('home.hero')}
                  <span className="text-gradient d-block">Flowra</span>
                </h1>
                <p className="text-white-50 fs-5 mb-5" style={{ maxWidth: '480px' }}>
                  {t('home.subtitle')}
                </p>
                <div className="d-flex gap-3 flex-wrap">
                  <Link to="/products" className="btn-flowra text-decoration-none">
                    {t('home.shop')} →
                  </Link>
                  <Link
                    to="/register"
                    className="btn-flowra-outline text-decoration-none"
                    style={{ color: 'white', borderColor: 'rgba(255,255,255,0.4)' }}
                  >
                    Join Flowra
                  </Link>
                </div>
              </div>
            </div>

            <div className="col-lg-6 d-none d-lg-flex justify-content-center">
              <div
                className="animate-fadeIn"
                style={{
                  width: '420px',
                  height: '420px',
                  background: 'radial-gradient(circle, rgba(233,30,140,0.2), transparent)',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '12rem',
                  animation: 'pulse 3s ease-in-out infinite',
                }}
              >
                🌸
              </div>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div
          className="position-absolute bottom-0 start-50 translate-middle-x pb-4"
          style={{ zIndex: 2 }}
        >
          <div
            style={{
              width: '30px',
              height: '50px',
              border: '2px solid rgba(255,255,255,0.3)',
              borderRadius: '15px',
              display: 'flex',
              justifyContent: 'center',
              paddingTop: '8px',
            }}
          >
            <div
              style={{
                width: '4px',
                height: '10px',
                background: 'var(--gradient)',
                borderRadius: '2px',
                animation: 'fadeInUp 1.5s ease infinite',
              }}
            />
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-5 bg-white">
        <div className="container">
          <div className="row text-center stagger-children">
            {[
              { number: '500+', label: 'Premium Products' },
              { number: '50K+', label: 'Happy Customers' },
              { number: '4.9★', label: 'Average Rating' },
              { number: '100%', label: 'Natural Ingredients' },
            ].map((stat, i) => (
              <div key={i} className="col-6 col-md-3 mb-4 animate-fadeInUp">
                <h2 className="fw-bold text-gradient" style={{ fontSize: '2.5rem' }}>
                  {stat.number}
                </h2>
                <p className="text-muted fw-500">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-5" style={{ background: 'var(--gradient-soft)' }}>
        <div className="container">
          <div className="text-center mb-5 animate-fadeInUp">
            <span className="badge-flowra mb-2 d-inline-block">Our Collection</span>
            <h2 className="fw-bold display-5">{t('home.featured')}</h2>
            <p className="text-muted mt-2">Handpicked favorites for your skin</p>
          </div>

          {loading ? (
            <LoadingSpinner />
          ) : featured.length > 0 ? (
            <div className="row g-4 stagger-children">
              {featured.map((product) => (
                <div key={product.id} className="col-sm-6 col-lg-3 animate-fadeInUp">
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-5">
              <p className="text-muted">No featured products yet.</p>
            </div>
          )}

          <div className="text-center mt-5">
            <Link to="/products" className="btn-flowra text-decoration-none">
              View All Products →
            </Link>
          </div>
        </div>
      </section>

      {/* Why Flowra */}
      <section className="py-5 bg-white">
        <div className="container">
          <div className="text-center mb-5">
            <span className="badge-flowra mb-2 d-inline-block">Why Us</span>
            <h2 className="fw-bold display-5">Why Choose Flowra?</h2>
          </div>
          <div className="row g-4 stagger-children">
            {[
              { icon: '🌿', title: 'Natural Ingredients', desc: 'All products made with carefully selected natural ingredients' },
              { icon: '🚚', title: 'Fast Delivery', desc: 'Get your skincare delivered to your door within 2-3 days' },
              { icon: '💯', title: 'Quality Guaranteed', desc: 'Dermatologist tested and approved for all skin types' },
              { icon: '💖', title: 'Made with Love', desc: 'Every product crafted with care and attention to detail' },
            ].map((item, i) => (
              <div key={i} className="col-sm-6 col-lg-3 animate-fadeInUp">
                <div
                  className="card-flowra p-4 text-center h-100"
                  style={{ cursor: 'default' }}
                >
                  <div style={{ fontSize: '3rem' }} className="mb-3">{item.icon}</div>
                  <h5 className="fw-bold mb-2">{item.title}</h5>
                  <p className="text-muted small mb-0">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section
        className="py-5"
        style={{
          background: 'linear-gradient(135deg, #0f0f0f, #1a0a12)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(circle at 50% 50%, rgba(233,30,140,0.15), transparent)',
          }}
        />
        <div className="container text-center position-relative" style={{ zIndex: 2 }}>
          <h2 className="display-5 fw-bold text-white mb-3">
            Ready for Glowing Skin? 🌸
          </h2>
          <p className="text-white-50 fs-5 mb-4">
            Join thousands of happy customers today
          </p>
          <Link to="/register" className="btn-flowra text-decoration-none fs-5 px-5 py-3">
            Get Started Free →
          </Link>
        </div>
      </section>
    </div>
  )
}

export default HomePage