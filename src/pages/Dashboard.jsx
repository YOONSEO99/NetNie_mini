import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { auth, db } from '../firebase/config'
import { signOut } from 'firebase/auth'
import {
  collection, addDoc, getDocs, doc,
  updateDoc, deleteDoc, query, where
} from 'firebase/firestore'

const icons = {
  list: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="3" cy="6" r="1.5" fill="currentColor" stroke="none"/><circle cx="3" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="3" cy="18" r="1.5" fill="currentColor" stroke="none"/></svg>,
  globe: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10"/></svg>,
  user: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>,
  plus: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  chevron: <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="6 9 12 15 18 9"/></svg>,
  trash: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg>,
  edit: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
}

const STATUS_COLORS = {
  'In Progress': { bar: '#BAC8D8', badge: 'bg-[#1A2A3A] text-[#BAC8D8]' },
  'Pending':     { bar: '#FCD34D', badge: 'bg-[#2A2010] text-[#FCD34D]' },
  'Done':        { bar: '#4ADE80', badge: 'bg-[#1A3028] text-[#4ADE80]' },
  'Blocked':     { bar: '#F87171', badge: 'bg-[#2A1010] text-[#F87171]' },
}

const inputCls = "bg-[#182230] border border-[#1E2A35] rounded-xl px-3 py-2.5 text-[#F2F6FA] text-sm outline-none focus:border-[#BAC8D8] placeholder-[#4A6070] w-full"
const labelCls = "text-[#BAC8D8] text-xs"

// ✅ Dashboard 밖에 선언 → 리렌더링해도 동일한 컴포넌트로 유지
function Field({ label, children }) {
  return (
    <div className="flex flex-col gap-1">
      <label className={labelCls}>{label}</label>
      {children}
    </div>
  )
}

// ✅ Dashboard 밖에 선언 → 포커스 날아가는 문제 해결
function Modal({ title, onClose, onSubmit, children }) {
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className="bg-[#0E141C] border border-[#182230] rounded-2xl p-6 w-full max-w-md">
        <h2 className="text-[#F2F6FA] font-semibold text-base mb-5">{title}</h2>
        <form onSubmit={onSubmit} className="flex flex-col gap-3">
          {children}
          <div className="flex gap-2 mt-2">
            <button type="button" onClick={onClose}
              className="flex-1 border border-[#1E2A35] text-[#6A8898] text-sm py-2.5 rounded-xl hover:border-[#BAC8D8] transition-colors">
              Cancel
            </button>
            <button type="submit"
              className="flex-1 bg-[#BAC8D8] text-[#0C1018] font-semibold text-sm py-2.5 rounded-xl hover:bg-[#D0DCE8] transition-colors">
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function Dashboard() {
  const navigate = useNavigate()
  const user = auth.currentUser
  const [projects, setProjects]               = useState([])
  const [selectedProject, setSelectedProject] = useState(null)
  const [tasks, setTasks]                     = useState([])
  const [expandedTask, setExpandedTask]       = useState(null)

  const [showProjectModal, setShowProjectModal] = useState(false)
  const [editingProject, setEditingProject]     = useState(null)
  const [showTaskModal, setShowTaskModal]       = useState(false)
  const [editingTask, setEditingTask]           = useState(null)

  const blankProject = { title: '', description: '', startTime: '', endTime: '', status: 'In Progress', meta: '' }
  const blankTask    = { title: '', assignee: '', dueDate: '', priority: 'Medium', notes: '' }

  const [projectForm, setProjectForm] = useState(blankProject)
  const [taskForm, setTaskForm]       = useState(blankTask)

  useEffect(() => { if (auth.currentUser) fetchProjects() },[])
  useEffect(() => { if (selectedProject) fetchTasks(selectedProject.id) }, [selectedProject])

  const fetchProjects = async () => {
    const q    = query(collection(db, 'projects'), where('uid', '==', user.uid))
    const snap = await getDocs(q)
    const data = snap.docs.map(d => ({ id: d.id, ...d.data() }))
    setProjects(data)
    if (data.length > 0 && !selectedProject) setSelectedProject(data[0])
  }

  const fetchTasks = async (projectId) => {
    const q    = query(collection(db, 'tasks'), where('projectId', '==', projectId))
    const snap = await getDocs(q)
    setTasks(snap.docs.map(d => ({ id: d.id, ...d.data() })))
  }

  const openNewProject  = () => { setProjectForm(blankProject); setEditingProject(null); setShowProjectModal(true) }
  const openEditProject = (e, p) => {
    e.stopPropagation()
    setProjectForm({ title: p.title, description: p.description, startTime: p.startTime, endTime: p.endTime, status: p.status, meta: p.meta })
    setEditingProject(p)
    setShowProjectModal(true)
  }

  const handleSaveProject = async (e) => {
    e.preventDefault()
    if (editingProject) {
      await updateDoc(doc(db, 'projects', editingProject.id), projectForm)
      setSelectedProject(prev => prev?.id === editingProject.id ? { ...prev, ...projectForm } : prev)
    } else {
      await addDoc(collection(db, 'projects'), { ...projectForm, uid: user.uid, createdAt: new Date() })
    }
    setShowProjectModal(false)
    fetchProjects()
  }

  const handleDeleteProject = async (id) => {
    await deleteDoc(doc(db, 'projects', id))
    setSelectedProject(null)
    fetchProjects()
  }

  const openNewTask  = () => { setTaskForm(blankTask); setEditingTask(null); setShowTaskModal(true) }
  const openEditTask = (e, task) => {
    e.stopPropagation()
    setTaskForm({ title: task.title, assignee: task.assignee, dueDate: task.dueDate, priority: task.priority, notes: task.notes })
    setEditingTask(task)
    setShowTaskModal(true)
  }

  const handleSaveTask = async (e) => {
    e.preventDefault()
    if (editingTask) {
      await updateDoc(doc(db, 'tasks', editingTask.id), taskForm)
    } else {
      await addDoc(collection(db, 'tasks'), { ...taskForm, projectId: selectedProject.id, done: false, createdAt: new Date() })
    }
    setShowTaskModal(false)
    fetchTasks(selectedProject.id)
  }

  const handleToggleTask = async (task) => {
    await updateDoc(doc(db, 'tasks', task.id), { done: !task.done })
    fetchTasks(selectedProject.id)
  }

  const handleDeleteTask = async (id) => {
    await deleteDoc(doc(db, 'tasks', id))
    fetchTasks(selectedProject.id)
  }

  const getProgress = () => tasks.length === 0 ? 0 : Math.round((tasks.filter(t => t.done).length / tasks.length) * 100)
  const handleLogout = async () => { await signOut(auth); navigate('/') }

  return (
    <div className="flex h-screen bg-[#0A0E18] overflow-hidden">

      {/* 아이콘 사이드바 */}
      <div className="w-[52px] bg-[#0C1018] border-r border-[#1A2535] flex flex-col items-center py-4 gap-2 flex-shrink-0">
        <div className="w-8 h-8 bg-[#BAC8D8] rounded-xl flex items-center justify-center font-bold text-[#0C1018] text-sm mb-4">N</div>
        <button className="w-7 h-7 rounded-lg bg-[#BAC8D8] text-[#0C1018] flex items-center justify-center">{icons.list}</button>
        <button onClick={() => navigate('/ip-tool')} className="w-7 h-7 rounded-lg text-[#4A6070] hover:bg-[#1E2A35] flex items-center justify-center transition-colors">{icons.globe}</button>
        <div className="flex-1" />
        <button onClick={() => navigate('/profile')} className="w-7 h-7 rounded-lg text-[#4A6070] hover:bg-[#1E2A35] flex items-center justify-center transition-colors">{icons.user}</button>
      </div>

      {/* 프로젝트 리스트 */}
      <div className="w-[300px] bg-[#0E141C] border-r border-[#182230] flex flex-col flex-shrink-0">
        <div className="flex items-center px-4 py-4 border-b border-[#182230]">
          <span className="text-[#F2F6FA] font-semibold text-sm flex-1">Projects</span>
          <button onClick={openNewProject} className="w-6 h-6 bg-[#BAC8D8] rounded-md flex items-center justify-center text-[#0C1018]">{icons.plus}</button>
        </div>
        <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2">
          {projects.length === 0 && (
            <p className="text-[#4A6070] text-xs text-center mt-8">No projects yet!<br/>Click + to add one</p>
          )}
          {projects.map(p => (
            <div
              key={p.id}
              onClick={() => setSelectedProject(p)}
              className={`rounded-xl p-3 cursor-pointer border transition-all ${selectedProject?.id === p.id ? 'border-[#BAC8D8] bg-[#1C2838]' : 'border-[#1E2A35] bg-[#182230] hover:bg-[#1C2838]'}`}
            >
              <div className="flex gap-2">
                <div className="w-[3px] rounded-full flex-shrink-0" style={{ background: STATUS_COLORS[p.status]?.bar || '#BAC8D8' }} />
                <div className="flex-1 min-w-0">
                  <div className="text-[10px] text-[#6A8898] mb-1">⏰ {p.startTime} – {p.endTime}</div>
                  <div className="text-[#F2F6FA] text-xs font-semibold truncate mb-1">{p.title}</div>
                  <div className="text-[#4A6070] text-[10px] truncate mb-2">{p.description}</div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#4A6070] text-[10px]">{p.meta}</span>
                    <div className="flex items-center gap-1.5">
                      <span className={`text-[9px] px-2 py-0.5 rounded-md font-medium ${STATUS_COLORS[p.status]?.badge}`}>{p.status}</span>
                      <button onClick={(e) => openEditProject(e, p)} className="text-[#4A6070] hover:text-[#BAC8D8] transition-colors p-0.5">
                        {icons.edit}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 상세 패널 */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {!selectedProject ? (
          <div className="flex-1 flex items-center justify-center text-[#4A6070] text-sm">Select a project from the left</div>
        ) : (
          <>
            <div className="flex items-center px-6 py-4 border-b border-[#182230] bg-[#0E141C]">
              <div className="flex-1">
                <div className="text-[#F2F6FA] font-semibold text-base">{selectedProject.title}</div>
                <div className="text-[#4A6070] text-xs mt-0.5">{tasks.length} tasks · {tasks.filter(t => t.done).length} done</div>
              </div>
              <div className="flex gap-2">
                <button onClick={openNewTask} className="bg-[#BAC8D8] text-[#0C1018] text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1">
                  {icons.plus} Task
                </button>
                <button onClick={() => handleDeleteProject(selectedProject.id)} className="text-[#F87171] hover:bg-[#2A1010] p-1.5 rounded-lg transition-colors">{icons.trash}</button>
                <button onClick={handleLogout} className="text-[#4A6070] hover:text-[#F2F6FA] text-xs px-3 py-1.5 rounded-lg border border-[#1E2A35] hover:border-[#BAC8D8] transition-colors">Logout</button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-4">
              <div className="bg-[#182230] border border-[#1E2A35] rounded-xl p-4">
                <div className="flex justify-between mb-2">
                  <span className="text-[#6A8898] text-xs">Progress</span>
                  <span className="text-[#BAC8D8] text-xs font-semibold">{getProgress()}%</span>
                </div>
                <div className="h-1.5 bg-[#1E2A35] rounded-full overflow-hidden">
                  <div className="h-full bg-[#BAC8D8] rounded-full transition-all" style={{ width: `${getProgress()}%` }} />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <div className="text-[#4A6070] text-[10px] uppercase tracking-wider font-semibold">Tasks</div>
                {tasks.length === 0 && <p className="text-[#4A6070] text-xs text-center py-4">No tasks yet! Click + Task to add one</p>}
                {tasks.map(task => (
                  <div key={task.id} className={`bg-[#182230] border rounded-xl overflow-hidden transition-all ${expandedTask === task.id ? 'border-[#2A3A4A]' : 'border-[#1E2A35]'}`}>
                    <div className="flex items-center gap-3 px-4 py-3 cursor-pointer" onClick={() => setExpandedTask(expandedTask === task.id ? null : task.id)}>
                      <div
                        onClick={(e) => { e.stopPropagation(); handleToggleTask(task) }}
                        className={`w-4 h-4 rounded-[4px] flex-shrink-0 flex items-center justify-center cursor-pointer transition-all ${task.done ? 'bg-[#BAC8D8]' : 'border-2 border-[#4A6070] hover:border-[#BAC8D8]'}`}
                      >
                        {task.done && <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="#0C1018" strokeWidth="3.5"><polyline points="20 6 9 17 4 12"/></svg>}
                      </div>
                      <span className={`flex-1 text-sm ${task.done ? 'line-through text-[#4A6070]' : 'text-[#F2F6FA]'}`}>{task.title}</span>
                      <div className="w-5 h-5 rounded-full bg-[#1E2A35] border border-[#2A3A4A] flex items-center justify-center text-[#BAC8D8] text-[8px] font-semibold flex-shrink-0">
                        {task.assignee?.slice(0, 2).toUpperCase()}
                      </div>
                      <div className={`text-[#4A6070] transition-transform ${expandedTask === task.id ? 'rotate-180' : ''}`}>{icons.chevron}</div>
                    </div>

                    {expandedTask === task.id && (
                      <div className="px-4 pb-4 pt-1 border-t border-[#1E2A35]">
                        <div className="pl-7 flex flex-col gap-3 pt-2">
                          <div className="flex gap-3 text-xs">
                            <span className="text-[#4A6070] w-14">Due</span>
                            <span className="text-[#BAC8D8]">{task.dueDate || '-'}</span>
                          </div>
                          <div className="flex gap-3 text-xs">
                            <span className="text-[#4A6070] w-14">Assignee</span>
                            <span className="text-[#BAC8D8]">{task.assignee || '-'}</span>
                          </div>
                          <div className="flex gap-3 text-xs">
                            <span className="text-[#4A6070] w-14">Priority</span>
                            <span className={`${task.priority === 'High' ? 'text-[#F87171]' : task.priority === 'Low' ? 'text-[#4ADE80]' : 'text-[#FCD34D]'}`}>{task.priority}</span>
                          </div>
                          {task.notes && (
                            <div className="flex flex-col gap-1">
                              <span className="text-[#4A6070] text-xs">Notes</span>
                              <p className="text-[#BAC8D8] text-xs bg-[#1E2A35] rounded-lg p-2">{task.notes}</p>
                            </div>
                          )}
                          <div className="flex gap-2">
                            <button onClick={(e) => openEditTask(e, task)} className="flex items-center gap-1 text-[#BAC8D8] text-xs hover:opacity-70">
                              {icons.edit} Edit task
                            </button>
                            <button onClick={() => handleDeleteTask(task.id)} className="flex items-center gap-1 text-[#F87171] text-xs hover:opacity-70">
                              {icons.trash} Delete task
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      {/* 프로젝트 추가/수정 모달 */}
      {showProjectModal && (
        <Modal
          title={editingProject ? 'Edit Project' : 'New Project'}
          onClose={() => setShowProjectModal(false)}
          onSubmit={handleSaveProject}
        >
          {[
            { label: 'Title',       key: 'title',       placeholder: 'Project title' },
            { label: 'Description', key: 'description', placeholder: 'Short description' },
            { label: 'Start Time',  key: 'startTime',   placeholder: 'ex) 09:00' },
            { label: 'End Time',    key: 'endTime',     placeholder: 'ex) 12:00' },
            { label: 'Meta',        key: 'meta',        placeholder: 'ex) 8 Devices • Floor 1' },
          ].map(({ label, key, placeholder }) => (
            <Field key={key} label={label}>
              <input value={projectForm[key]} onChange={(e) => setProjectForm({ ...projectForm, [key]: e.target.value })}
                placeholder={placeholder} className={inputCls} />
            </Field>
          ))}
          <Field label="Status">
            <select value={projectForm.status} onChange={(e) => setProjectForm({ ...projectForm, status: e.target.value })} className={inputCls}>
              {Object.keys(STATUS_COLORS).map(s => <option key={s}>{s}</option>)}
            </select>
          </Field>
        </Modal>
      )}

      {/* 태스크 추가/수정 모달 */}
      {showTaskModal && (
        <Modal
          title={editingTask ? 'Edit Task' : 'New Task'}
          onClose={() => setShowTaskModal(false)}
          onSubmit={handleSaveTask}
        >
          {[
            { label: 'Title',    key: 'title',    placeholder: 'Task title' },
            { label: 'Assignee', key: 'assignee', placeholder: 'ex) Mike Kim' },
            { label: 'Due Date', key: 'dueDate',  placeholder: 'ex) May 10, 2026' },
          ].map(({ label, key, placeholder }) => (
            <Field key={key} label={label}>
              <input value={taskForm[key]} onChange={(e) => setTaskForm({ ...taskForm, [key]: e.target.value })}
                placeholder={placeholder} className={inputCls} />
            </Field>
          ))}
          <Field label="Priority">
            <select value={taskForm.priority} onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })} className={inputCls}>
              <option>High</option><option>Medium</option><option>Low</option>
            </select>
          </Field>
          <Field label="Notes">
            <textarea value={taskForm.notes} onChange={(e) => setTaskForm({ ...taskForm, notes: e.target.value })}
              placeholder="Optional notes..." className={`${inputCls} resize-none h-16`} />
          </Field>
        </Modal>
      )}

    </div>
  )
}

export default Dashboard