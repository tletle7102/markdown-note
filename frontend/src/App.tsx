import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'

const LandingPage = lazy(() => import('./pages/LandingPage'))
const LoginPage = lazy(() => import('./pages/LoginPage'))
const RegisterPage = lazy(() => import('./pages/RegisterPage'))
const NoteListPage = lazy(() => import('./pages/NoteListPage'))
const NoteViewPage = lazy(() => import('./pages/NoteViewPage'))
const NoteEditPage = lazy(() => import('./pages/NoteEditPage'))
const NoteCreatePage = lazy(() => import('./pages/NoteCreatePage'))
const SettingsPage = lazy(() => import('./pages/SettingsPage'))

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? <>{children}</> : <Navigate to="/landing" replace />
}

function Header() {
  const { isAuthenticated, username, logout } = useAuth()
  const navigate = useNavigate()
  if (!isAuthenticated) return null
  return (
    <header className="header">
      <Link to="/" className="brand">마크다운노트</Link>
      <nav className="nav">
        <Link to="/">목록</Link>
        <Link to="/new">새 노트</Link>
        <Link to="/settings">설정</Link>
        <span className="user">{username}</span>
        <button onClick={() => { logout(); navigate('/landing') }}>로그아웃</button>
      </nav>
    </header>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <Header />
      <main className="container">
        <Suspense fallback={<div className="loading">로딩 중…</div>}>
          <Routes>
            <Route path="/landing" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/" element={<PrivateRoute><NoteListPage /></PrivateRoute>} />
            <Route path="/notes/:filename" element={<PrivateRoute><NoteViewPage /></PrivateRoute>} />
            <Route path="/notes/:filename/edit" element={<PrivateRoute><NoteEditPage /></PrivateRoute>} />
            <Route path="/new" element={<PrivateRoute><NoteCreatePage /></PrivateRoute>} />
            <Route path="/settings" element={<PrivateRoute><SettingsPage /></PrivateRoute>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>
    </AuthProvider>
  )
}
