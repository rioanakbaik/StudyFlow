import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'

type Note = {
  id: number
  title: string
  content: string
  course: string
  updatedAt: string
}

function loadNotes(): Note[] {
  try {
    const data = JSON.parse(localStorage.getItem('studyflow-notes') || '[]')
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

function NotesPage({ courses }: { courses: { id: number; name: string }[] }) {
  const [notes, setNotes] = useState<Note[]>(loadNotes)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [course, setCourse] = useState('')
  const [editingId, setEditingId] = useState<number | null>(null)

  useEffect(() => {
    localStorage.setItem('studyflow-notes', JSON.stringify(notes))
  }, [notes])

  function resetForm() {
    setEditingId(null)
    setTitle('')
    setContent('')
    setCourse('')
  }

  function saveNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!title.trim() || !content.trim()) return

    const updatedAt = new Date().toISOString()

    if (editingId !== null) {
      setNotes((previous) =>
        previous.map((item) =>
          item.id === editingId
            ? { ...item, title: title.trim(), content: content.trim(), course, updatedAt }
            : item
        )
      )
    } else {
      setNotes((previous) => [
        ...previous,
        { id: Date.now(), title: title.trim(), content: content.trim(), course, updatedAt },
      ])
    }
    resetForm()
  }

  function startEdit(item: Note) {
    setEditingId(item.id)
    setTitle(item.title)
    setContent(item.content)
    setCourse(item.course)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function deleteNote(id: number) {
    if (!window.confirm('Delete this note?')) return
    if (editingId === id) resetForm()
    setNotes((previous) => previous.filter((item) => item.id !== id))
  }

  const sortedNotes = [...notes].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))

  return (
    <>
      <div className="assignment-panel">
        <h2>{editingId !== null ? 'Edit Note' : 'New Note'}</h2>
        <p className="panel-description">Write down what you learn in class.</p>

        <form className="assignment-form" onSubmit={saveNote}>
          <label>
            Title
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Example: Chapter 2 key points"
              required
            />
          </label>

          <label>
            Course (optional)
            <select value={course} onChange={(event) => setCourse(event.target.value)}>
              <option value="">General</option>
              {courses.map((item) => (
                <option key={item.id} value={item.name}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>

          <label>
            Note
            <textarea
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder="Write your note here..."
              required
            />
          </label>

          <button className="add-button" type="submit">
            {editingId !== null ? 'Save Changes' : '+ Add Note'}
          </button>

          {editingId !== null && (
            <button className="view-all-button" type="button" onClick={resetForm}>
              Cancel
            </button>
          )}
        </form>
      </div>

      <div className="assignment-panel">
        <h2>Your Notes ({notes.length})</h2>

        {notes.length === 0 ? (
          <div className="empty-state">
            <span>▧</span>
            <h3>No notes yet</h3>
            <p>Your notes will appear here.</p>
          </div>
        ) : (
          <div className="notes-grid">
            {sortedNotes.map((item) => (
              <article className="note-card" key={item.id}>
                <h3>{item.title}</h3>
                <small>
                  {item.course || 'General'} ·{' '}
                  {new Date(item.updatedAt).toLocaleDateString()}
                </small>
                <p>{item.content}</p>

                <div className="note-actions">
                  <button
                    className="view-all-button"
                    type="button"
                    onClick={() => startEdit(item)}
                  >
                    Edit
                  </button>
                  <button
                    className="delete-button"
                    type="button"
                    onClick={() => deleteNote(item.id)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </>
  )
}

export default NotesPage
