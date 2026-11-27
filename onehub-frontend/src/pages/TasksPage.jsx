import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CheckSquare, Plus, Trash2, CalendarDays, Pencil, X } from 'lucide-react';
import EmptyState from '../components/common/EmptyState';
import ConfirmDialog from '../components/common/ConfirmDialog';
import PageBackButton from '../components/common/PageBackButton';

const STORAGE_KEY = 'onehub_tasks_v1';
const readTasks = () => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch { return []; } };

export default function TasksPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState(readTasks);
  const [filter, setFilter] = useState('All Tasks');
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState('Normal');
  const [category, setCategory] = useState('Personal');
  const [reminder, setReminder] = useState('');
  const [editing, setEditing] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  useEffect(() => { if (location.state?.prefillTitle) { setTitle(location.state.prefillTitle); setCategory(location.state.category || 'Personal'); navigate(location.pathname, { replace: true, state: null }); } }, [location.state, location.pathname, navigate]);
  const persist = (next) => { setTasks(next); localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); };
  const submit = (event) => {
    event.preventDefault();
    if (!title.trim()) return;
    const nextItem = { id: editing?.id || crypto.randomUUID(), title: title.trim(), dueDate, reminder, priority, category, completed: editing?.completed || false, createdAt: editing?.createdAt || new Date().toISOString() };
    persist(editing ? tasks.map((task) => task.id === editing.id ? nextItem : task) : [nextItem, ...tasks]);
    setTitle(''); setDueDate(''); setReminder(''); setPriority('Normal'); setCategory('Personal'); setEditing(null);
  };
  const visible = useMemo(() => tasks.filter((task) => filter === 'Completed' ? task.completed : filter === 'Today' ? !task.completed && task.dueDate === new Date().toISOString().slice(0,10) : filter === 'Upcoming' ? !task.completed && (!task.dueDate || task.dueDate > new Date().toISOString().slice(0,10)) : filter === 'All Tasks' || !task.completed), [tasks, filter]);
  const remove = () => { persist(tasks.filter((task) => task.id !== deleteId)); setDeleteId(null); };
  return <div className="workspace-page"><PageBackButton/><header className="page-header"><div><h1 className="page-title"><CheckSquare size={21} color="var(--accent)"/>Tasks</h1><p className="page-subtitle">Capture reminders and keep your next steps in view. Tasks are saved on this device.</p></div></header>
    <form className="card task-create" onSubmit={submit}><input className="form-input" placeholder="What needs to get done?" value={title} onChange={(e)=>setTitle(e.target.value)} aria-label="Task title" required/><input className="form-input" type="date" value={dueDate} onChange={(e)=>setDueDate(e.target.value)} aria-label="Due date"/><input className="form-input" type="datetime-local" value={reminder} onChange={(e)=>setReminder(e.target.value)} aria-label="Reminder time"/><select className="form-input" value={priority} onChange={(e)=>setPriority(e.target.value)} aria-label="Priority"><option>Normal</option><option>High</option><option>Low</option></select><select className="form-input" value={category} onChange={(e)=>setCategory(e.target.value)} aria-label="Category"><option>Personal</option><option>Developer</option><option>Study</option><option>Work</option></select><button className="btn btn-primary" type="submit"><Plus size={15}/>{editing?'Save task':'Add task'}</button>{editing&&<button type="button" className="btn btn-secondary" onClick={()=>{setEditing(null);setTitle('');}}>Cancel</button>}</form>
    <nav className="workspace-tabs" aria-label="Task filters">{['All Tasks','Today','Upcoming','Completed'].map((item)=><button key={item} className={filter===item?'active':''} onClick={()=>setFilter(item)}>{item}<span>{item==='Completed'?tasks.filter(t=>t.completed).length:tasks.filter(t=>item==='All Tasks'||(item==='Today'?!t.completed&&t.dueDate===new Date().toISOString().slice(0,10):item==='Upcoming'?!t.completed&&(!t.dueDate||t.dueDate>new Date().toISOString().slice(0,10)):!t.completed)).length}</span></button>)}</nav>
    <section className="card task-list">{visible.length===0?<EmptyState icon={CheckSquare} title="No tasks here yet" description="Add a task above to keep a reminder close at hand."/>:visible.map((task)=><article className={`task-row ${task.completed?'is-complete':''}`} key={task.id}><input type="checkbox" checked={task.completed} onChange={()=>persist(tasks.map(t=>t.id===task.id?{...t,completed:!t.completed}:t))} aria-label={`Mark ${task.title} ${task.completed?'incomplete':'complete'}`}/><div className="task-row-copy"><strong>{task.title}</strong><span><CalendarDays size={12}/>{task.dueDate?new Date(`${task.dueDate}T12:00:00`).toLocaleDateString():'No due date'} · {task.category}{task.reminder?` · Reminder ${new Date(task.reminder).toLocaleString()}`:''}</span></div><span className={`task-priority priority-${task.priority.toLowerCase()}`}>{task.priority}</span><button className="btn-ghost btn-icon btn-sm" title="Edit task" onClick={()=>{setEditing(task);setTitle(task.title);setDueDate(task.dueDate);setReminder(task.reminder||'');setPriority(task.priority);setCategory(task.category);}}><Pencil size={14}/></button><button className="btn-ghost btn-icon btn-sm" title="Delete task" onClick={()=>setDeleteId(task.id)}><Trash2 size={14}/></button></article>)}</section>
    <p className="workspace-note">Tasks and reminder times are saved on this device. Reminder notifications require a task backend; create tasks directly from inbox updates with the check icon.</p>
    <ConfirmDialog isOpen={!!deleteId} onClose={()=>setDeleteId(null)} onConfirm={remove} title="Delete task" message="Delete this task? This cannot be undone." confirmText="Delete" isDanger/>
  </div>;
}
