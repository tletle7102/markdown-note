import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import { notesApi, Note } from '../api/notes'

export default function NoteViewPage() {
  const { filename } = useParams<{ filename: string }>()
  const navigate = useNavigate()
  const [note, setNote] = useState<Note | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!filename) return
    notesApi.get(filename)
      .then(setNote)
      .catch((err) => setError(err.response?.data?.error ?? '노트를 불러올 수 없습니다.'))
  }, [filename])

  const handleDelete = async () => {
    if (!filename) return
    if (!confirm(`"${filename}" 노트를 삭제하시겠습니까?`)) return
    try {
      await notesApi.remove(filename)
      navigate('/')
    } catch (err: any) {
      setError(err.response?.data?.error ?? '삭제 실패')
    }
  }

  if (error) return <div className="error">{error}</div>
  if (!note) return <div className="loading">불러오는 중…</div>

  return (
    <div>
      <div className="form-actions">
        <h2 style={{ flex: 1, margin: 0 }}>{note.filename}</h2>
        <Link to={`/notes/${encodeURIComponent(note.filename)}/edit`}><button>편집</button></Link>
        <button className="danger" onClick={handleDelete}>삭제</button>
      </div>
      <div className="markdown">
        <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
          {note.content}
        </ReactMarkdown>
      </div>
    </div>
  )
}
