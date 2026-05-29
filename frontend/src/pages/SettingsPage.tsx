import { FormEvent, useEffect, useState } from 'react'
import { userApi, UserProfile } from '../api/user'

export default function SettingsPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [githubToken, setGithubToken] = useState('')
  const [githubRepo, setGithubRepo] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    userApi.me().then((p) => {
      setProfile(p)
      setGithubRepo(p.githubRepo ?? '')
    }).catch((err) => setError(err.response?.data?.error ?? '프로필 로드 실패'))
  }, [])

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setMessage(null)
    setSaving(true)
    try {
      const updated = await userApi.updateGithub(githubToken, githubRepo)
      setProfile(updated)
      setGithubToken('')
      setMessage('GitHub 설정이 저장되었습니다.')
    } catch (err: any) {
      setError(err.response?.data?.error ?? '저장 실패')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <h2>설정</h2>
      {error && <div className="error">{error}</div>}
      {message && <div className="error" style={{ background: 'rgba(86,156,214,0.15)', borderColor: 'var(--accent)', color: 'var(--accent)' }}>{message}</div>}
      {profile && <p>안녕하세요, <strong>{profile.username}</strong>님. GitHub 연동: {profile.githubConnected ? '✅' : '❌'}</p>}
      <form onSubmit={submit}>
        <h3>GitHub 연동</h3>
        <p style={{ color: 'var(--fg-muted)', fontSize: '0.9rem' }}>
          1. <a href="https://github.com/settings/tokens?type=beta" target="_blank" rel="noreferrer">GitHub 토큰 발급</a> — Fine-grained PAT 권장, 대상 저장소에 <b>Contents: Read &amp; Write</b> 권한 부여<br/>
          2. 저장소 형식: <code>owner/repo</code> (예: <code>tletle7102/my-notes</code>)
        </p>
        <div className="field">
          <label>GitHub Personal Access Token</label>
          <input type="password" value={githubToken} onChange={(e) => setGithubToken(e.target.value)} required placeholder={profile?.githubConnected ? '저장됨 (변경하려면 다시 입력)' : 'ghp_...'} />
        </div>
        <div className="field">
          <label>저장소 (owner/repo)</label>
          <input value={githubRepo} onChange={(e) => setGithubRepo(e.target.value)} required placeholder="tletle7102/my-notes" />
        </div>
        <div className="form-actions">
          <button type="submit" disabled={saving}>{saving ? '저장 중…' : '저장'}</button>
        </div>
      </form>
    </div>
  )
}
