import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function LandingPage() {
  const { isAuthenticated } = useAuth()
  if (isAuthenticated) return <Navigate to="/" replace />
  return (
    <div className="landing">
      <h1>마크다운노트</h1>
      <p>GitHub 저장소를 백엔드로 쓰는 마크다운 노트 PWA</p>
      <div className="actions">
        <Link to="/login"><button>로그인</button></Link>
        <Link to="/register"><button className="secondary">회원가입</button></Link>
      </div>
    </div>
  )
}
