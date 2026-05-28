import { FormEvent, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function RegisterPage() {
  const { isAuthenticated, register, loading } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  if (isAuthenticated) return <Navigate to="/" replace />

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    try {
      await register(username, password)
      navigate('/settings')
    } catch (err: any) {
      setError(err.response?.data?.error ?? '회원가입 실패')
    }
  }

  return (
    <form onSubmit={submit} style={{ maxWidth: 400, margin: '3rem auto' }}>
      <h2>회원가입</h2>
      {error && <div className="error">{error}</div>}
      <div className="field">
        <label>아이디 (3~20자)</label>
        <input value={username} onChange={(e) => setUsername(e.target.value)} required minLength={3} maxLength={20} />
      </div>
      <div className="field">
        <label>비밀번호 (8자 이상)</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} />
      </div>
      <div className="form-actions">
        <button type="submit" disabled={loading}>회원가입</button>
      </div>
    </form>
  )
}
