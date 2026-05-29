import { FormEvent, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { notesApi, Note } from '../api/notes'

export default function NoteEditPage() {
  const { filename } = useParams<{ filename: string }>()
  const navigate = useNavigate()
  const [note, setNote] = useState<Note | null>(null)
  const [content, setContent] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!filename) return
    notesApi.get(filename).then((n) => {
      setNote(n)
      setContent(n.content)
    }).catch((err) => setError(err.response?.data?.error ?? '노트 불러오기 실패'))
  }, [filename])

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!note || !filename) return
    setError(null)
    setSaving(true)
    try {
      const updated = await notesApi.update(filename, content, note.sha)
      navigate(`/notes/${encodeURIComponent(updated.filename)}`)
    } catch (err: any) {
      setError(err.response?.data?.error ?? '저장 실패')
    } finally {
      setSaving(false)
    }
  }

  if (error && !note) return <div className="error">{error}</div>
  if (!note) return <div className="loading">불러오는 중…</div>

  return (
    <form onSubmit={submit}>
      <h2>{note.filename} 편집</h2>
      {error && <div className="error">{error}</div>}
      <div className="field">
        <textarea value={content} onChange={(e) => setContent(e.target.value)} required />
      </div>
      <div className="form-actions">
        <button type="submit" disabled={saving}>{saving ? '저장 중…' : '저장'}</button>
        <button type="button" className="secondary" onClick={() => navigate(-1)}>취소</button>
      </div>
    </form>
  )
}
