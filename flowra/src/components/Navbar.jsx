import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import useAuthStore from '../store/authStore'
import useCartStore from '../store/cartStore'

function Navbar() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const { user, accessToken, logout, isAdmin } = useAuthStore()
  const itemCount = useCartStore((state) => state.itemCount())
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [adminOpen, setAdminOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => setMenuOpen(false), [location])

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const toggleLanguage = () => {
    i18n.changeLanguage(i18n.language === 'en' ? 'ar' : 'en')
  }

  const adminLinks = [
    { label: '📦 Manage Products',   to: '/admin/products'   },
    { label: '🧾 Manage Orders',     to: '/admin/orders'     },
    { label: '🏷️ Manage Categories', to: '/admin/categories' },
    { label: '🎟️ Manage Coupons',    to: '/admin/coupons'    },
  ]

  return (
    <nav
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
        padding: scrolled ? '10px 0' : '18px 0',
        background: scrolled
          ? 'rgba(10, 10, 10, 0.97)'
          : 'rgba(10, 10, 10, 0.85)',
        backdropFilter: 'blur(24px)',
        borderBottom: scrolled
          ? '1px solid rgba(233, 30, 140, 0.2)'
          : '1px solid transparent',
        transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
        boxShadow: scrolled ? '0 4px 30px rgba(0,0,0,0.3)' : 'none',
      }}
    >
      <div className="container">
        <div className="d-flex align-items-center justify-content-between">

          {/* Logo */}
          <Link
            to="/"
            className="text-decoration-none d-flex align-items-center gap-2"
            style={{ zIndex: 2 }}
          >
            <span style={{ fontSize: '1.6rem' }}>🌸</span>
            <span
              style={{
                fontSize: '1.4rem',
                fontWeight: 800,
                background: 'linear-gradient(135deg, #fff, #e91e8c)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                letterSpacing: '-0.5px',
              }}
            >
              Flowra
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <div className="d-none d-lg-flex align-items-center gap-4">
            {[
              { label: t('nav.home'), to: '/' },
              { label: t('nav.products'), to: '/products' },
            ].map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="text-decoration-none"
                style={{
                  color: location.pathname === link.to
                    ? '#e91e8c'
                    : 'rgba(255,255,255,0.8)',
                  fontWeight: 500,
                  fontSize: '0.95rem',
                  position: 'relative',
                  transition: 'color 0.3s ease',
                  paddingBottom: '4px',
                }}
              >
                {link.label}
                {location.pathname === link.to && (
                  <span
                    style={{
                      position: 'absolute',
                      bottom: 0,
                      left: 0,
                      right: 0,
                      height: '2px',
                      background: 'var(--gradient)',
                      borderRadius: '2px',
                    }}
                  />
                )}
              </Link>
            ))}
          </div>

          {/* Right Side */}
          <div className="d-none d-lg-flex align-items-center gap-3">
            {/* Language Toggle */}
            <button
              onClick={toggleLanguage}
              style={{
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.15)',
                color: 'white',
                borderRadius: '50px',
                padding: '6px 14px',
                fontSize: '0.85rem',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.3s ease',
              }}
              onMouseEnter={(e) => {
                e.target.style.background = 'rgba(233,30,140,0.2)'
                e.target.style.borderColor = 'rgba(233,30,140,0.4)'
              }}
              onMouseLeave={(e) => {
                e.target.style.background = 'rgba(255,255,255,0.08)'
                e.target.style.borderColor = 'rgba(255,255,255,0.15)'
              }}
            >
              {i18n.language === 'en' ? '🌐 عربي' : '🌐 EN'}
            </button>

            {accessToken ? (
              <>
                {/* Cart - hidden for admin */}
                {!isAdmin() && (
                  <Link
                    to="/cart"
                    className="text-decoration-none position-relative"
                    style={{
                      background: 'rgba(255,255,255,0.08)',
                      border: '1px solid rgba(255,255,255,0.15)',
                      color: 'white',
                      borderRadius: '50px',
                      padding: '8px 16px',
                      fontSize: '0.9rem',
                      fontWeight: 500,
                      transition: 'all 0.3s ease',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    🛒 {t('nav.cart')}
                    {itemCount > 0 && (
                      <span
                        style={{
                          background: 'var(--gradient)',
                          color: 'white',
                          borderRadius: '50%',
                          width: '20px',
                          height: '20px',
                          fontSize: '0.7rem',
                          fontWeight: 700,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {itemCount}
                      </span>
                    )}
                  </Link>
                )}

                {/* Orders - hidden for admin */}
                {!isAdmin() && (
                  <Link
                    to="/orders"
                    className="text-decoration-none"
                    style={{
                      color: 'rgba(255,255,255,0.8)',
                      fontWeight: 500,
                      fontSize: '0.95rem',
                      transition: 'color 0.3s',
                    }}
                  >
                    {t('nav.orders')}
                  </Link>
                )}

                {/* Admin Dropdown - Desktop */}
                {isAdmin() && (
                  <div
                    style={{ position: 'relative' }}
                    onMouseEnter={() => setAdminOpen(true)}
                    onMouseLeave={() => setAdminOpen(false)}
                  >
                    {/* Trigger */}
                    <div
                      style={{
                        color: '#e91e8c',
                        fontWeight: 600,
                        fontSize: '0.9rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '4px 0',
                        userSelect: 'none',
                      }}
                    >
                      ⚙️ {t('nav.admin')}
                      <span style={{
                        fontSize: '0.65rem',
                        marginTop: '1px',
                        display: 'inline-block',
                        transition: 'transform 0.2s',
                        transform: adminOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                      }}>
                        ▼
                      </span>
                    </div>

                    {/* Dropdown Panel */}
                    {adminOpen && (
                      <div
                        style={{
                          position: 'absolute',
                          top: 'calc(100% + 2px)',
                          right: 0,
                          minWidth: '210px',
                          background: 'rgba(15, 15, 15, 0.98)',
                          border: '1px solid rgba(233, 30, 140, 0.25)',
                          borderRadius: '12px',
                          padding: '8px',
                          boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
                          zIndex: 1100,
                        }}
                      >
                        {/* Invisible bridge to prevent gap between trigger and panel */}
                        <div style={{
                          position: 'absolute',
                          top: '-10px',
                          left: 0,
                          right: 0,
                          height: '10px',
                          background: 'transparent',
                        }} />

                        {/* Dashboard */}
                        <Link
                          to="/admin"
                          className="text-decoration-none"
                          style={{
                            display: 'block',
                            padding: '9px 12px 12px',
                            borderRadius: '8px',
                            color: '#e91e8c',
                            fontSize: '0.88rem',
                            fontWeight: 600,
                            marginBottom: '4px',
                            borderBottom: '1px solid rgba(233,30,140,0.15)',
                          }}
                        >
                          🏠 Dashboard
                        </Link>

                        {/* Feature links */}
                        {adminLinks.map((item) => (
                          <Link
                            key={item.to}
                            to={item.to}
                            className="text-decoration-none"
                            style={{
                              display: 'block',
                              padding: '9px 12px',
                              borderRadius: '8px',
                              color: 'rgba(255,255,255,0.85)',
                              fontSize: '0.88rem',
                              fontWeight: 500,
                              transition: 'background 0.2s, color 0.2s',
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.background = 'rgba(233,30,140,0.12)'
                              e.currentTarget.style.color = '#e91e8c'
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.background = 'transparent'
                              e.currentTarget.style.color = 'rgba(255,255,255,0.85)'
                            }}
                          >
                            {item.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* User + Logout */}
                <div className="d-flex align-items-center gap-2">
                  <div
                    style={{
                      width: '36px',
                      height: '36px',
                      background: 'var(--gradient)',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      fontWeight: 700,
                      fontSize: '0.85rem',
                    }}
                  >
                    {user?.firstName?.[0]?.toUpperCase() || '👤'}
                  </div>
                  <button
                    onClick={handleLogout}
                    style={{
                      background: 'rgba(233,30,140,0.15)',
                      border: '1px solid rgba(233,30,140,0.3)',
                      color: '#e91e8c',
                      borderRadius: '50px',
                      padding: '7px 16px',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                    }}
                  >
                    {t('nav.logout')}
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-decoration-none"
                  style={{
                    color: 'rgba(255,255,255,0.85)',
                    fontWeight: 500,
                    fontSize: '0.95rem',
                    transition: 'color 0.3s',
                  }}
                >
                  {t('nav.login')}
                </Link>
                <Link
                  to="/register"
                  className="btn-flowra text-decoration-none"
                  style={{ fontSize: '0.9rem', padding: '9px 22px' }}
                >
                  {t('nav.register')} ✨
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="d-lg-none"
            onClick={() => setMenuOpen(!menuOpen)}
            style={{
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.15)',
              color: 'white',
              borderRadius: '10px',
              padding: '8px 12px',
              cursor: 'pointer',
              fontSize: '1.1rem',
            }}
          >
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div
            className="d-lg-none animate-fadeInUp"
            style={{
              marginTop: '16px',
              padding: '20px',
              background: 'rgba(20,20,20,0.98)',
              borderRadius: '16px',
              border: '1px solid rgba(233,30,140,0.2)',
            }}
          >
            <div className="d-flex flex-column gap-3">
              <Link to="/" className="text-decoration-none text-white fw-500">{t('nav.home')}</Link>
              <Link to="/products" className="text-decoration-none text-white fw-500">{t('nav.products')}</Link>
              {accessToken ? (
                <>
                  {/* Cart - hidden for admin */}
                  {!isAdmin() && (
                    <Link to="/cart" className="text-decoration-none text-white">
                      {t('nav.cart')} {itemCount > 0 && `(${itemCount})`}
                    </Link>
                  )}
                  {/* Orders - hidden for admin */}
                  {!isAdmin() && (
                    <Link to="/orders" className="text-decoration-none text-white">
                      {t('nav.orders')}
                    </Link>
                  )}
                  {/* Mobile: flat admin links */}
                  {isAdmin() && (
                    <>
                      <Link
                        to="/admin"
                        className="text-decoration-none"
                        style={{ color: '#e91e8c', fontWeight: 600 }}
                      >
                        ⚙️ Dashboard
                      </Link>
                      {adminLinks.map((item) => (
                        <Link
                          key={item.to}
                          to={item.to}
                          className="text-decoration-none"
                          style={{
                            color: 'rgba(255,255,255,0.8)',
                            paddingLeft: '12px',
                            fontSize: '0.9rem',
                          }}
                        >
                          {item.label}
                        </Link>
                      ))}
                    </>
                  )}
                  <button onClick={handleLogout} className="btn-flowra-outline w-100">
                    {t('nav.logout')}
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="text-decoration-none text-white">{t('nav.login')}</Link>
                  <Link to="/register" className="btn-flowra text-decoration-none text-center">{t('nav.register')}</Link>
                </>
              )}
              <button onClick={toggleLanguage} className="btn-flowra-outline w-100">
                {i18n.language === 'en' ? '🌐 عربي' : '🌐 EN'}
              </button>
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}

export default Navbar