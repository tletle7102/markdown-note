import { FormEvent, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { notesApi } from '../api/notes'

export default function NoteCreatePage() {
  const [filename, setFilename] = useState('')
  const [content, setContent] = useState('# 새 노트\n\n')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const navigate = useNavigate()

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setSaving(true)
    try {
      let name = filename.trim()
      if (!name.endsWith('.md')) name = name + '.md'
      const note = await notesApi.create(name, content)
      navigate(`/notes/${encodeURIComponent(note.filename)}`)
    } catch (err: any) {
      setError(err.response?.data?.error ?? '저장 실패')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit}>
      <h2>새 노트</h2>
      {error && <div className="error">{error}</div>}
      <div className="field">
        <label>파일명 (.md 자동 추가)</label>
        <input value={filename} onChange={(e) => setFilename(e.target.value)} required placeholder="my-note" />
      </div>
      <div className="field">
        <label>내용 (마크다운)</label>
        <textarea value={content} onChange={(e) => setContent(e.target.value)} required />
      </div>
      <div className="form-actions">
        <button type="submit" disabled={saving}>{saving ? '저장 중…' : '저장'}</button>
        <button type="button" className="secondary" onClick={() => navigate('/')}>취소</button>
      </div>
    </form>
  )
}
