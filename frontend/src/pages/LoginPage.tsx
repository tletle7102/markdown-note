import { FormEvent, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function LoginPage() {
  const { isAuthenticated, login, loading } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  if (isAuthenticated) return <Navigate to="/" replace />

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    try {
      await login(username, password)
      navigate('/')
    } catch (err: any) {
      setError(err.response?.data?.error ?? '로그인 실패')
    }
  }

  return (
    <form onSubmit={submit} style={{ maxWidth: 400, margin: '3rem auto' }}>
      <h2>로그인</h2>
      {error && <div className="error">{error}</div>}
      <div className="field">
        <label>아이디</label>
        <input value={username} onChange={(e) => setUsername(e.target.value)} required autoFocus />
      </div>
      <div className="field">
        <label>비밀번호</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      </div>
      <div className="form-actions">
        <button type="submit" disabled={loading}>로그인</button>
        <Link to="/register"><button type="button" className="secondary">회원가입</button></Link>
      </div>
    </form>
  )
}
