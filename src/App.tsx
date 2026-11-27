import { useEffect, useState } from 'react'
import type { CSSProperties, FormEvent } from 'react'
import './App.css'

type Page = 'Dashboard' | 'My Courses' | 'Assignments' | 'Calendar' | 'Notes'
type Status = 'Not Started' | 'In Progress' | 'Completed'

type Assignment = {
  id: number
  title: string
  course: string
  deadline: string
  status: Status
}

type Course = {
  id: number
  name: string
  lecturer: string
  color: string
}

const menus: { name: Page; icon: string }[] = [
  { name: 'Dashboard', icon: '◈' },
  { name: 'My Courses', icon: '▦' },
  { name: 'Assignments', icon: '▤' },
  { name: 'Calendar', icon: '◷' },
  { name: 'Notes', icon: '▧' },
]

// Baca list dari localStorage dengan aman (pastikan hasilnya array)
function loadList<T>(key: string): T[] {
  try {
    const data = JSON.parse(localStorage.getItem(key) || '[]')
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

function App() {
  const [activePage, setActivePage] = useState<Page>('Dashboard')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)

  const [assignments, setAssignments] = useState<Assignment[]>(() =>
    loadList<Assignment>('studyflow-assignments')
  )
  const [courses, setCourses] = useState<Course[]>(() =>
    loadList<Course>('studyflow-courses')
  )

  const [title, setTitle] = useState('')
  const [course, setCourse] = useState('')
  const [deadline, setDeadline] = useState('')
  const [courseName, setCourseName] = useState('')
  const [lecturer, setLecturer] = useState('')
  const [courseColor, setCourseColor] = useState('#8B5CF6')

  useEffect(() => {
    localStorage.setItem('studyflow-assignments', JSON.stringify(assignments))
  }, [assignments])

  useEffect(() => {
    localStorage.setItem('studyflow-courses', JSON.stringify(courses))
  }, [courses])

  // ASSIGNMENT FUNCTIONS
  function addAssignment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!title.trim() || !course || !deadline) return

    const newAssignment: Assignment = {
      id: Date.now(),
      title: title.trim(),
      course,
      deadline,
      status: 'Not Started',
    }

    setAssignments((previous) => [...previous, newAssignment])
    setTitle('')
    setCourse('')
    setDeadline('')
  }

  function changeStatus(id: number, status: Status) {
    setAssignments((previous) =>
      previous.map((item) => (item.id === id ? { ...item, status } : item))
    )
  }

  function deleteAssignment(id: number) {
    setAssignments((previous) => previous.filter((item) => item.id !== id))
  }

  // COURSE FUNCTIONS
  function addCourse(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const name = courseName.trim()
    if (!name) return

    const alreadyExists = courses.some(
      (item) => item.name.toLowerCase() === name.toLowerCase()
    )
    if (alreadyExists) {
      window.alert(`Course "${name}" already exists.`)
      return
    }

    const newCourse: Course = {
      id: Date.now(),
      name,
      lecturer: lecturer.trim(),
      color: courseColor,
    }

    setCourses((previous) => [...previous, newCourse])
    setCourseName('')
    setLecturer('')
    setCourseColor('#8B5CF6')
  }

  function deleteCourse(id: number) {
    const selectedCourse = courses.find((item) => item.id === id)
    if (!selectedCourse) return

    const hasAssignments = assignments.some(
      (item) => item.course === selectedCourse.name
    )

    if (hasAssignments) {
      window.alert(
        `Cannot delete "${selectedCourse.name}" because it is still used by assignments.`
      )
      return
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete "${selectedCourse.name}"?`
    )
    if (!confirmed) return

    setCourses((previous) => previous.filter((item) => item.id !== id))
  }

  // DASHBOARD DATA
  const completedCount = assignments.filter(
    (item) => item.status === 'Completed'
  ).length

  const pendingCount = assignments.length - completedCount

  const progressPercent =
    assignments.length === 0
      ? 0
      : Math.round((completedCount / assignments.length) * 100)

  const recentAssignments = [...assignments]
    .sort((a, b) => b.id - a.id)
    .slice(0, 3)

  return (
    <div className="app">
      <aside className={`sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <div className="brand">
          <div className="brand-icon">S</div>
          {!sidebarCollapsed && <span>StudyFlow</span>}

          <button
            className="sidebar-toggle"
            type="button"
            onClick={() => setSidebarCollapsed((previous) => !previous)}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? '›' : '‹'}
          </button>
        </div>

        <nav
          className="liquid-nav"
          style={
            {
              '--active-index': menus.findIndex(
                (menu) => menu.name === activePage
              ),
            } as CSSProperties
          }
        >
          <div className="nav-indicator" />

          {menus.map((menu) => (
            <button
              key={menu.name}
              type="button"
              className={`nav-item ${activePage === menu.name ? 'active' : ''}`}
              onClick={() => setActivePage(menu.name)}
            >
              <span className="nav-icon">{menu.icon}</span>
              <span>{menu.name}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="profile-wrapper">
            <button
              className="profile profile-trigger"
              type="button"
              onClick={() => setProfileOpen((previous) => !previous)}
              aria-expanded={profileOpen}
            >
              <div className="avatar">S</div>

              {!sidebarCollapsed && (
                <>
                  <div className="profile-details">
                    <strong>Student</strong>
                    <small>My Workspace</small>
                  </div>
                  <span className="profile-arrow">
                    {profileOpen ? '⌃' : '⌄'}
                  </span>
                </>
              )}
            </button>

            {profileOpen && !sidebarCollapsed && (
              <div className="profile-dropdown">
                <div className="dropdown-heading">
                  <strong>Student</strong>
                  <small>Personal Account</small>
                </div>

                <div className="dropdown-option">
                  <span>◉</span>
                  <div>
                    <strong>My Profile</strong>
                    <small>Coming soon</small>
                  </div>
                </div>

                <div className="dropdown-option">
                  <span>⚙</span>
                  <div>
                    <strong>Settings</strong>
                    <small>Coming soon</small>
                  </div>
                </div>

                <button
                  className="dropdown-close"
                  type="button"
                  onClick={() => setProfileOpen(false)}
                >
                  Close Menu
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <span className="breadcrumb">Workspace / {activePage}</span>
          <div className="topbar-right">
            <span className="date">Your learning space</span>
            <div className="avatar">S</div>
          </div>
        </header>

        <section className="content">
          {/* DASHBOARD */}
          {activePage === 'Dashboard' && (
            <>
              <div className="welcome">
                <div>
                  <span className="eyebrow">STUDENT WORKSPACE</span>
                  <h1>Good day, Student.</h1>
                  <p>Make today count. One task at a time.</p>
                </div>
                <div className="welcome-decoration">✦</div>
              </div>

              <div className="dashboard-overview">
                <div className="overview-header">
                  <div>
                    <span className="eyebrow">YOUR PERFORMANCE</span>
                    <h2>Learning Progress</h2>
                    <p>Keep moving forward, one task at a time.</p>
                  </div>
                  <div className="progress-number">{progressPercent}%</div>
                </div>

                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>

                <div className="progress-footer">
                  <span>{completedCount} completed</span>
                  <span>{assignments.length} total assignments</span>
                </div>
              </div>

              <div className="recent-panel">
                <div className="recent-header">
                  <div>
                    <span className="eyebrow">STAY ORGANIZED</span>
                    <h2>Recent Assignments</h2>
                  </div>
                  <button
                    className="view-all-button"
                    type="button"
                    onClick={() => setActivePage('Assignments')}
                  >
                    View All →
                  </button>
                </div>

                {recentAssignments.length === 0 ? (
                  <div className="recent-empty">
                    <p>No assignments yet.</p>
                    <button
                      className="view-all-button"
                      type="button"
                      onClick={() => setActivePage('Assignments')}
                    >
                      Add your first assignment →
                    </button>
                  </div>
                ) : (
                  <div className="recent-list">
                    {recentAssignments.map((item) => (
                      <div className="recent-item" key={item.id}>
                        <div className="recent-item-info">
                          <strong>{item.title}</strong>
                          <small>
                            {item.course} · Deadline: {item.deadline}
                          </small>
                        </div>
                        <span
                          className={`status-pill ${
                            item.status === 'Completed'
                              ? 'status-completed'
                              : item.status === 'In Progress'
                                ? 'status-progress'
                                : 'status-pending'
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="stats">
                <div className="stat-card">
                  <span className="stat-label">Active Courses</span>
                  <h2>{courses.length}</h2>
                  <span className="stat-note">Your enrolled courses</span>
                </div>
                <div className="stat-card">
                  <span className="stat-label">Pending Tasks</span>
                  <h2>{pendingCount}</h2>
                  <span className="stat-note">Tasks to be completed</span>
                </div>
                <div className="stat-card">
                  <span className="stat-label">Completed</span>
                  <h2>{completedCount}</h2>
                  <span className="stat-note">Tasks finished</span>
                </div>
              </div>

              <div className="section-heading">
                <h2>My Workspace</h2>
                <p>Everything you need to stay on track.</p>
              </div>

              <div className="workspace-grid">
                {menus
                  .filter((menu) => menu.name !== 'Dashboard')
                  .map((menu) => (
                    <button
                      className="workspace-card"
                      type="button"
                      key={menu.name}
                      onClick={() => setActivePage(menu.name)}
                    >
                      <div className="card-icon purple">{menu.icon}</div>
                      <h3>{menu.name}</h3>
                      <p>Open your {menu.name.toLowerCase()} workspace.</p>
                      <span className="card-link">Explore {menu.name} ↗</span>
                    </button>
                  ))}
              </div>
            </>
          )}

          {/* ASSIGNMENTS */}
          {activePage === 'Assignments' && (
            <>
              <div className="welcome">
                <div>
                  <span className="eyebrow">YOUR ACADEMIC WORK</span>
                  <h1>Assignment Center</h1>
                  <p>Keep every task organized and on schedule.</p>
                </div>
                <div className="welcome-decoration">✦</div>
              </div>

              <div className="stats">
                <div className="stat-card">
                  <span className="stat-label">All Assignments</span>
                  <h2>{assignments.length}</h2>
                </div>
                <div className="stat-card">
                  <span className="stat-label">Pending</span>
                  <h2>{pendingCount}</h2>
                </div>
                <div className="stat-card">
                  <span className="stat-label">Completed</span>
                  <h2>{completedCount}</h2>
                </div>
              </div>

              <div className="assignment-panel">
                <h2>Add New Assignment</h2>
                <p className="panel-description">
                  Enter the details of your new task.
                </p>

                <form className="assignment-form" onSubmit={addAssignment}>
                  <label>
                    Assignment title
                    <input
                      value={title}
                      onChange={(event) => setTitle(event.target.value)}
                      placeholder="Example: Chapter 1 Summary"
                      required
                    />
                  </label>

                  <label>
                    Course / Subject
                    <select
                      value={course}
                      onChange={(event) => setCourse(event.target.value)}
                      required
                      disabled={courses.length === 0}
                    >
                      <option value="">
                        {courses.length === 0
                          ? 'Add a course first'
                          : 'Select Course'}
                      </option>
                      {courses.map((item) => (
                        <option key={item.id} value={item.name}>
                          {item.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Deadline
                    <input
                      type="date"
                      value={deadline}
                      onChange={(event) => setDeadline(event.target.value)}
                      required
                    />
                  </label>

                  <button
                    className="add-button"
                    type="submit"
                    disabled={courses.length === 0}
                  >
                    + Add Assignment
                  </button>
                </form>

                {courses.length === 0 && (
                  <p className="panel-description">
                    You need at least one course before adding an assignment.{' '}
                    <button
                      className="view-all-button"
                      type="button"
                      onClick={() => setActivePage('My Courses')}
                    >
                      Go to My Courses →
                    </button>
                  </p>
                )}
              </div>

              <div className="assignment-panel">
                <h2>Your Assignments</h2>
                <p className="panel-description">
                  Update the status as you make progress.
                </p>

                {assignments.length === 0 ? (
                  <div className="empty-state">
                    <span>▤</span>
                    <h3>No assignments yet</h3>
                    <p>Your added assignments will appear here.</p>
                  </div>
                ) : (
                  <div className="assignment-list">
                    {assignments.map((item) => (
                      <article className="assignment-item" key={item.id}>
                        <div className="assignment-info">
                          <h3>{item.title}</h3>
                          <p>{item.course}</p>
                          <small>Deadline: {item.deadline}</small>
                        </div>

                        <div className="assignment-actions">
                          <select
                            value={item.status}
                            onChange={(event) =>
                              changeStatus(item.id, event.target.value as Status)
                            }
                          >
                            <option>Not Started</option>
                            <option>In Progress</option>
                            <option>Completed</option>
                          </select>

                          <button
                            className="delete-button"
                            type="button"
                            onClick={() => deleteAssignment(item.id)}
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
          )}

          {/* MY COURSES */}
          {activePage === 'My Courses' && (
            <>
              <div className="welcome">
                <div>
                  <span className="eyebrow">YOUR LEARNING SPACE</span>
                  <h1>My Courses</h1>
                  <p>Organize your subjects and stay on track.</p>
                </div>
                <div className="welcome-decoration">✦</div>
              </div>

              <div className="assignment-panel">
                <h2>Add New Course</h2>
                <p className="panel-description">
                  Add a subject to your personal workspace.
                </p>

                <form className="assignment-form" onSubmit={addCourse}>
                  <label>
                    Course Name
                    <input
                      value={courseName}
                      onChange={(event) => setCourseName(event.target.value)}
                      placeholder="Example: Mathematics"
                      required
                    />
                  </label>

                  <label>
                    Lecturer Name
                    <input
                      value={lecturer}
                      onChange={(event) => setLecturer(event.target.value)}
                      placeholder="Example: Mr. John"
                    />
                  </label>

                  <label>
                    Course Color
                    <input
                      type="color"
                      value={courseColor}
                      onChange={(event) => setCourseColor(event.target.value)}
                    />
                  </label>

                  <button className="add-button" type="submit">
                    + Add Course
                  </button>
                </form>
              </div>

              <div className="assignment-panel">
                <h2>Your Courses ({courses.length})</h2>

                {courses.length === 0 ? (
                  <div className="empty-state">
                    <span>▦</span>
                    <h3>No courses yet</h3>
                    <p>Your courses will appear here.</p>
                  </div>
                ) : (
                  <div className="course-grid">
                    {courses.map((item) => (
                      <article
                        className="course-card"
                        key={item.id}
                        style={{ borderTop: `3px solid ${item.color}` }}
                      >
                        <div
                          className="course-color"
                          style={{ background: item.color }}
                        />
                        <h3>{item.name}</h3>
                        <p>{item.lecturer || 'No lecturer added'}</p>

                        <button
                          className="delete-button"
                          type="button"
                          onClick={() => deleteCourse(item.id)}
                        >
                          Delete Course
                        </button>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {/* OTHER PAGES */}
          {(activePage === 'Calendar' || activePage === 'Notes') && (
            <div className="welcome">
              <div>
                <span className="eyebrow">STUDENT WORKSPACE</span>
                <h1>{activePage}</h1>
                <p>This workspace is coming soon.</p>
              </div>
              <div className="welcome-decoration">✦</div>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default App