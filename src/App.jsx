import { BrowserRouter, Routes, Route, Navigate, NavLink, Link } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/login'
import Signup from './pages/signup'
import Login from './pages/login'
import Feed from './pages/feed'
import Friends from './pages/friends'
import logo from './assets/logo.jpg'
// import Admin from './pages/admin'

const API_URL = import.meta.env.VITE_API_URL;

export const ENDPOINTS = {
  signup: `${API_URL}/signup`,
  login: `${API_URL}/login`,
  whoami: `${API_URL}/whoami`,
  posts: `${API_URL}/posts`,
  createPost: `${API_URL}/posts`,
  updatePost: (id) => `${API_URL}/posts/${id}`,
  deletePost: (id) => `${API_URL}/posts/${id}`,
  users: `${API_URL}/users`,
  friends: `${API_URL}/friends`,
  adminBanUser: (id) => `${API_URL}/admin/users/${id}/ban`,
  adminUnbanUser: (id) => `${API_URL}/admin/users/${id}/unban`,
  adminDeleteUser: (id) => `${API_URL}/admin/users/${id}`,
}

function RequireAuth({ children }) {
  const { token } = useAuth()
  return token ? children : <Navigate to="/login" replace />
}

function GuestOnly({ children }) {
  const { token } = useAuth()
  return token ? <Navigate to="/feed" replace /> : children
}

function Nav() {
  const { token, user, logout } = useAuth()
  if (!token) return null

  return (
    <header className="site-header">
      <div className="nav-container">

        <Link to="/feed" className="brand">
          <img src={logo} alt="FaceSmash" className="brand-logo" />
          <span>FaceSmash</span>
        </Link>

        <nav className="main-nav">
          <NavLink
            to="/feed"
            className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
          >
            Feed
          </NavLink>

          <NavLink
            to="/friends"
            className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
          >
            Friends
          </NavLink>
        </nav>

        <div className="nav-account">
          <span className="nav-username">
            {user?.username || 'Loading...'}
          </span>

          {user?.role === 'admin' && (
            <span className="admin-label">ADMIN</span>
          )}

          <button className="logout-button" onClick={logout}>
            Log out
          </button>
        </div>

      </div>
    </header>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Nav />
        <main className="page-container">
          <Routes>
            <Route
              path="/signup"
              element={<GuestOnly><Signup /></GuestOnly>}
            />

            <Route
              path="/login"
              element={<GuestOnly><Login /></GuestOnly>}
            />

            <Route
              path="/feed"
              element={<RequireAuth><Feed /></RequireAuth>}
            />

            <Route
              path="/friends"
              element={<RequireAuth><Friends /></RequireAuth>}
            />

            <Route path="/" element={<Navigate to="/feed" replace />} />
            <Route path="*" element={<Navigate to="/feed" replace />} />
          </Routes>
        </main>
      </BrowserRouter>
    </AuthProvider>
  )
}
