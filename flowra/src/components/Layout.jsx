import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import Toast from './Toast'

function Layout() {
  return (
    <div className="d-flex flex-column min-vh-100">
      <Toast />
      <Navbar />
      <main className="flex-grow-1" style={{ paddingTop: '80px' }}>
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

export default Layout