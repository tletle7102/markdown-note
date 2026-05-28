import { apiClient } from './client'

export interface NoteListItem {
  filename: string
  path: string
}

export interface Note {
  filename: string
  content: string
  sha: string
}

export const notesApi = {
  list: () => apiClient.get<NoteListItem[]>('/notes').then((r) => r.data),
  get: (filename: string) =>
    apiClient.get<Note>(`/notes/${encodeURIComponent(filename)}`).then((r) => r.data),
  create: (filename: string, content: string) =>
    apiClient.post<Note>('/notes', { filename, content }).then((r) => r.data),
  update: (filename: string, content: string, sha: string) =>
    apiClient
      .put<Note>(`/notes/${encodeURIComponent(filename)}`, { content, sha })
      .then((r) => r.data),
  remove: (filename: string) =>
    apiClient.delete(`/notes/${encodeURIComponent(filename)}`).then(() => undefined),
}
