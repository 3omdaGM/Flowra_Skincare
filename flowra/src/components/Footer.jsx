import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

function Footer() {
  const { t } = useTranslation()

  return (
    <footer
      style={{
        background: 'linear-gradient(135deg, #0a0a0a 0%, #120808 50%, #0a0a0a 100%)',
        borderTop: '1px solid rgba(233, 30, 140, 0.15)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Glow effects */}
      <div
        style={{
          position: 'absolute',
          top: '-100px',
          left: '10%',
          width: '300px',
          height: '300px',
          background: 'radial-gradient(circle, rgba(233,30,140,0.08) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: '-50px',
          right: '10%',
          width: '200px',
          height: '200px',
          background: 'radial-gradient(circle, rgba(255,109,184,0.06) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />

      <div className="container position-relative" style={{ zIndex: 2 }}>
        {/* Top Section */}
        <div className="row py-5 g-4">
          {/* Brand */}
          <div className="col-lg-4 col-md-6">
            <Link to="/" className="text-decoration-none d-flex align-items-center gap-2 mb-3">
              <span style={{ fontSize: '1.8rem' }}>🌸</span>
              <span
                style={{
                  fontSize: '1.5rem',
                  fontWeight: 800,
                  background: 'linear-gradient(135deg, #fff, #e91e8c)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                Flowra
              </span>
            </Link>
            <p style={{ color: 'rgba(255,255,255,0.5)', lineHeight: 1.8, maxWidth: '280px', fontSize: '0.9rem' }}>
              Premium skincare crafted with love. Discover your perfect routine with our curated collection.
            </p>

            {/* Social Icons */}
            <div className="d-flex gap-3 mt-4">
              {['📘', '📸', '🐦', '▶️'].map((icon, i) => (
                <div
                  key={i}
                  style={{
                    width: '40px',
                    height: '40px',
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    fontSize: '1rem',
                    transition: 'all 0.3s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(233,30,140,0.2)'
                    e.currentTarget.style.borderColor = 'rgba(233,30,140,0.4)'
                    e.currentTarget.style.transform = 'translateY(-3px)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.06)'
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'
                    e.currentTarget.style.transform = 'translateY(0)'
                  }}
                >
                  {icon}
                </div>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div className="col-lg-2 col-md-6 col-6">
            <h6 style={{ color: 'white', fontWeight: 700, marginBottom: '20px', fontSize: '0.95rem' }}>
              Quick Links
            </h6>
            <div className="d-flex flex-column gap-3">
              {[
                { label: t('nav.home'), to: '/' },
                { label: t('nav.products'), to: '/products' },
                { label: t('nav.login'), to: '/login' },
                { label: t('nav.register'), to: '/register' },
              ].map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="text-decoration-none"
                  style={{
                    color: 'rgba(255,255,255,0.5)',
                    fontSize: '0.9rem',
                    transition: 'all 0.3s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.color = '#e91e8c'
                    e.target.style.paddingLeft = '6px'
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.color = 'rgba(255,255,255,0.5)'
                    e.target.style.paddingLeft = '0'
                  }}
                >
                  → {link.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Categories */}
          <div className="col-lg-2 col-md-6 col-6">
            <h6 style={{ color: 'white', fontWeight: 700, marginBottom: '20px', fontSize: '0.95rem' }}>
              Categories
            </h6>
            <div className="d-flex flex-column gap-3">
              {['Moisturizers', 'Serums', 'Cleansers', 'Sunscreen', 'Eye Care'].map((cat) => (
                <Link
                  key={cat}
                  to="/products"
                  className="text-decoration-none"
                  style={{
                    color: 'rgba(255,255,255,0.5)',
                    fontSize: '0.9rem',
                    transition: 'all 0.3s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.color = '#e91e8c'
                    e.target.style.paddingLeft = '6px'
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.color = 'rgba(255,255,255,0.5)'
                    e.target.style.paddingLeft = '0'
                  }}
                >
                  → {cat}
                </Link>
              ))}
            </div>
          </div>

          {/* Contact + Newsletter */}
          <div className="col-lg-4 col-md-6">
            <h6 style={{ color: 'white', fontWeight: 700, marginBottom: '20px', fontSize: '0.95rem' }}>
              Stay in the Loop
            </h6>
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem', marginBottom: '16px' }}>
              Get skincare tips and exclusive offers.
            </p>
            <div className="d-flex gap-2 mb-4">
              <input
                type="email"
                placeholder="your@email.com"
                style={{
                  flex: 1,
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.15)',
                  borderRadius: '50px',
                  padding: '10px 18px',
                  color: 'white',
                  fontSize: '0.85rem',
                  outline: 'none',
                }}
              />
              <button className="btn-flowra" style={{ padding: '10px 20px', fontSize: '0.85rem' }}>
                Join
              </button>
            </div>

            <div className="d-flex flex-column gap-2">
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem', margin: 0 }}>
                📧 hello@flowra.com
              </p>
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem', margin: 0 }}>
                📍 Cairo, Egypt
              </p>
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem', margin: 0 }}>
                📞 +20 100 000 0000
              </p>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div style={{ height: '1px', background: 'linear-gradient(90deg, transparent, rgba(233,30,140,0.3), transparent)' }} />

        {/* Bottom */}
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-center py-4 gap-3">
          <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.85rem', margin: 0 }}>
            © {new Date().getFullYear()} Flowra. All rights reserved. Made with 💖
          </p>
          <div className="d-flex gap-4">
            {['Privacy Policy', 'Terms of Service', 'Cookie Policy'].map((item) => (
              <span
                key={item}
                style={{
                  color: 'rgba(255,255,255,0.35)',
                  fontSize: '0.8rem',
                  cursor: 'pointer',
                  transition: 'color 0.3s',
                }}
                onMouseEnter={(e) => e.target.style.color = '#e91e8c'}
                onMouseLeave={(e) => e.target.style.color = 'rgba(255,255,255,0.35)'}
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer