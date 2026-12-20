import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/login'
import Signup from './pages/signup'
import Login from './pages/login'
import Feed from './pages/feed'
import Friends from './pages/friends'
import Admin from './pages/admin'

const API_URL = import.meta.env.VITE_API_URL;

export const ENDPOINTS = {
  // signup: `${API_URL}/signup`, // POST { email, password, username }
  signup: `${API_URL}/signup`,
  // login: `${API_URL}/login`, // POST { email, password } -> token
  login: `${API_URL}/login`,
  whoami: `${API_URL}/whoami`,
  // posts: `${API_URL}/posts`, // GET public + friends' posts
  posts: `${API_URL}/posts`,
  // createPost: `${API_URL}/posts`, // POST { title, content, visibility } -> new post
  createPost: `${API_URL}/posts`,
  updatePost: (id) => `${API_URL}/posts/${id}`,
  deletePost: (id) => `${API_URL}/posts/${id}`,
  // users: `${API_URL}/users`, // GET all users
  users: `${API_URL}/users`,
  // friends: `${API_URL}/friends`, // POST { friend_id } -> follow a user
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
  if (!token) {
    return (
      <nav>
        <Link to="/login">Login</Link> | <Link to="/signup">Sign up</Link>
      </nav>
    )
  }
  return (
    <nav>
      <Link to="/feed">Feed</Link> | <Link to="/friends">Friends</Link> |{' '}
      {user?.role === 'admin' && (
        <>
          {' | '}
          <Link to="/admin">Admin</Link>
        </>
      )}

      {' | '}

      <button onClick={logout}>Log out</button>
    </nav>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Nav />
        <hr />
        <Routes>
          <Route path="/signup" element={<GuestOnly><Signup /></GuestOnly>} />
          <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
          <Route path="/feed" element={<RequireAuth><Feed /></RequireAuth>} />
          <Route path="/friends" element={<RequireAuth><Friends /></RequireAuth>} />
          <Route path="*" element={<Navigate to="/feed" replace />} />
          <Route path="/admin" element={<RequireAuth><Admin /></RequireAuth>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
