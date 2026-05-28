import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { notesApi, NoteListItem } from '../api/notes'

export default function NoteListPage() {
  const [notes, setNotes] = useState<NoteListItem[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()

  useEffect(() => {
    notesApi.list()
      .then(setNotes)
      .catch((err) => {
        const msg = err.response?.data?.error ?? '노트 목록을 불러올 수 없습니다.'
        setError(msg)
        if (err.response?.status === 400) {
          setTimeout(() => navigate('/settings'), 1500)
        }
      })
  }, [navigate])

  if (error) return <div className="error">{error}</div>
  if (!notes) return <div className="loading">불러오는 중…</div>
  if (notes.length === 0)
    return (
      <div>
        <p>노트가 아직 없습니다.</p>
        <Link to="/new"><button>첫 노트 만들기</button></Link>
      </div>
    )

  return (
    <div>
      <h2>노트 ({notes.length})</h2>
      <ul className="note-list">
        {notes.map((n) => (
          <li key={n.filename}>
            <Link to={`/notes/${encodeURIComponent(n.filename)}`}>{n.filename}</Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
