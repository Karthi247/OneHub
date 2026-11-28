import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight, Bell, CalendarDays, Check, CheckSquare, Clock3,
  Folder, ListTodo, Plus, Settings2, Sparkles, Trash2, Pencil, X,
} from 'lucide-react';
import EmptyState from '../components/common/EmptyState';
import ConfirmDialog from '../components/common/ConfirmDialog';
import PageBackButton from '../components/common/PageBackButton';
import './TasksPage.css';

const STORAGE_KEY = 'onehub_tasks_v1';
const FILTERS = ['All Tasks', 'Today', 'Upcoming', 'Completed'];
const readTasks = () => {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch { return []; }
};
const localDateKey = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};
const dateLabel = (task) => {
  if (task.reminder) return `Reminder ${new Date(task.reminder).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}`;
  if (!task.dueDate) return 'No due date';
  const today = localDateKey();
  if (task.dueDate === today) return 'Today';
  if (task.dueDate === localDateKey(new Date(Date.now() + 86400000))) return 'Tomorrow';
  return new Date(`${task.dueDate}T12:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};

export default function TasksPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const titleInput = useRef(null);
  const reminderInput = useRef(null);
  const [tasks, setTasks] = useState(readTasks);
  const [filter, setFilter] = useState('All Tasks');
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState('Normal');
  const [category, setCategory] = useState('Personal');
  const [reminder, setReminder] = useState('');
  const [editing, setEditing] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const today = localDateKey();

  useEffect(() => {
    if (location.state?.prefillTitle) {
      setTitle(location.state.prefillTitle);
      setCategory(location.state.category || 'Personal');
      titleInput.current?.focus();
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.state, location.pathname, navigate]);

  const persist = (next) => {
    setTasks(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };
  const counts = useMemo(() => ({
    'All Tasks': tasks.length,
    Today: tasks.filter((task) => !task.completed && task.dueDate === today).length,
    Upcoming: tasks.filter((task) => !task.completed && task.dueDate && task.dueDate > today).length,
    Completed: tasks.filter((task) => task.completed).length,
  }), [tasks, today]);
  const visible = useMemo(() => tasks.filter((task) => {
    if (filter === 'Completed') return task.completed;
    if (filter === 'Today') return !task.completed && task.dueDate === today;
    if (filter === 'Upcoming') return !task.completed && task.dueDate && task.dueDate > today;
    return true;
  }), [tasks, filter, today]);
  const groupedTasks = useMemo(() => {
    const groups = [
      { title: 'Today', items: visible.filter((task) => !task.completed && task.dueDate && task.dueDate <= today) },
      { title: 'Upcoming', items: visible.filter((task) => !task.completed && (!task.dueDate || task.dueDate > today)) },
      { title: 'Completed', items: visible.filter((task) => task.completed) },
    ];
    return groups.filter((group) => group.items.length);
  }, [visible, today]);
  const completedCount = tasks.filter((task) => task.completed).length;
  const progress = tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0;

  const resetForm = () => {
    setTitle(''); setDueDate(''); setReminder(''); setPriority('Normal');
    setCategory('Personal'); setEditing(null);
  };
  const submit = (event) => {
    event.preventDefault();
    if (!title.trim()) return;
    const nextItem = {
      id: editing?.id || crypto.randomUUID(), title: title.trim(), dueDate, reminder,
      priority, category, completed: editing?.completed || false,
      createdAt: editing?.createdAt || new Date().toISOString(),
    };
    persist(editing ? tasks.map((task) => task.id === editing.id ? nextItem : task) : [nextItem, ...tasks]);
    resetForm();
  };
  const toggleTask = (id) => persist(tasks.map((task) => task.id === id ? { ...task, completed: !task.completed } : task));
  const editTask = (task) => {
    setEditing(task); setTitle(task.title); setDueDate(task.dueDate || '');
    setReminder(task.reminder || ''); setPriority(task.priority || 'Normal');
    setCategory(task.category || 'Personal'); titleInput.current?.focus();
  };
  const remove = () => { persist(tasks.filter((task) => task.id !== deleteId)); setDeleteId(null); };
  const focusNewTask = () => { titleInput.current?.focus(); titleInput.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }); };

  return (
    <div className="workspace-page tasks-page">
      <PageBackButton />
      <header className="tasks-header">
        <div className="tasks-title-block">
          <span className="tasks-title-icon"><CheckSquare size={23} /></span>
          <div><h1>Tasks</h1><p>Capture reminders and keep your next steps in view.</p></div>
        </div>
      </header>

      <section className="tasks-summary" aria-label="Task summary">
        <SummaryCard icon={ListTodo} label="All Tasks" count={counts['All Tasks']} tone="orange" />
        <SummaryCard icon={CalendarDays} label="Today" count={counts.Today} tone="blue" />
        <SummaryCard icon={Clock3} label="Upcoming" count={counts.Upcoming} tone="violet" />
        <SummaryCard icon={Check} label="Completed" count={counts.Completed} tone="green" />
      </section>

      <form className="tasks-create" onSubmit={submit}>
        <label className="tasks-title-field"><span className="sr-only">Task title</span><Sparkles size={16} /><input ref={titleInput} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="What needs to get done?" required /></label>
        <label className="tasks-field"><span className="sr-only">Due date</span><CalendarDays size={15} /><input type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} aria-label="Due date" /></label>
        <label className="tasks-field tasks-reminder-field"><span className="sr-only">Reminder time</span><Bell size={15} /><input ref={reminderInput} type="datetime-local" value={reminder} onChange={(event) => setReminder(event.target.value)} aria-label="Reminder time" /></label>
        <label className="tasks-select"><span className="sr-only">Priority</span><select value={priority} onChange={(event) => setPriority(event.target.value)} aria-label="Priority"><option>Normal</option><option>High</option><option>Low</option></select></label>
        <label className="tasks-select"><span className="sr-only">Category</span><select value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Category"><option>Personal</option><option>Developer</option><option>Study</option><option>Work</option></select></label>
        <button className="tasks-add-button" type="submit"><Plus size={17} />{editing ? 'Save task' : 'Add task'}</button>
        {editing && <button className="tasks-cancel-button" type="button" onClick={resetForm} aria-label="Cancel edit"><X size={16} /></button>}
      </form>

      <div className="tasks-content-grid">
        <main className="tasks-main-column">
          <nav className="tasks-filters" aria-label="Task filters">
            {FILTERS.map((item) => <button type="button" key={item} className={filter === item ? 'active' : ''} onClick={() => setFilter(item)}>{item}<span>{counts[item]}</span></button>)}
          </nav>
          {groupedTasks.length ? groupedTasks.map((group) => (
            <section className="tasks-group" key={group.title}>
              <h2><i />{group.title}<span>{group.items.length} {group.items.length === 1 ? 'task' : 'tasks'}</span></h2>
              <div className="tasks-list">
                {group.items.map((task) => <TaskRow key={task.id} task={task} today={today} onToggle={toggleTask} onEdit={editTask} onDelete={setDeleteId} />)}
              </div>
            </section>
          )) : <section className="tasks-empty card"><EmptyState icon={CheckSquare} title="No tasks in this view" description={filter === 'Today' ? 'Tasks due today will show up here.' : 'Add a task above to keep your next steps in view.'} /></section>}
          <p className="tasks-storage-note">Tasks and reminder times are saved on this device. Reminder notifications require a task backend.</p>
        </main>

        <aside className="tasks-side-column" aria-label="Task tools">
          <section className="tasks-panel tasks-progress-panel">
            <h2>Task Progress</h2>
            <div className="tasks-progress-content">
              <div className="tasks-progress-ring" style={{ '--progress': `${progress}%` }}><span>{progress}%</span></div>
              <div className="tasks-progress-detail"><strong>{completedCount} of {tasks.length} tasks completed</strong><div className="tasks-progress-track"><i style={{ width: `${progress}%` }} /></div></div>
            </div>
          </section>
          <section className="tasks-panel tasks-quick-panel">
            <h2>Quick Actions</h2>
            <button type="button" onClick={focusNewTask}><Plus size={18} /><span>Add new task</span><ArrowRight size={15} /></button>
            <button type="button" onClick={() => { reminderInput.current?.focus(); reminderInput.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }}><Bell size={17} /><span>Set a reminder</span><ArrowRight size={15} /></button>
            <button type="button" onClick={() => navigate('/calendar')}><CalendarDays size={17} /><span>View calendar</span><ArrowRight size={15} /></button>
            <button type="button" onClick={() => navigate('/settings/notifications')}><Settings2 size={17} /><span>Task settings</span><ArrowRight size={15} /></button>
          </section>
        </aside>
      </div>
      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={remove} title="Delete task" message="Delete this task? This cannot be undone." confirmText="Delete" isDanger />
    </div>
  );
}

function SummaryCard({ icon: Icon, label, count, tone }) {
  return <article className="tasks-summary-card"><span className={`tasks-summary-icon ${tone}`}><Icon size={21} /></span><div><span>{label}</span><strong>{count}</strong></div></article>;
}

function TaskRow({ task, today, onToggle, onEdit, onDelete }) {
  const overdue = !task.completed && task.dueDate && task.dueDate < today;
  return <article className={`tasks-row ${task.completed ? 'is-complete' : ''} ${overdue ? 'is-overdue' : ''}`}>
    <input type="checkbox" checked={!!task.completed} onChange={() => onToggle(task.id)} aria-label={`Mark ${task.title} ${task.completed ? 'incomplete' : 'complete'}`} />
    <div className="tasks-row-copy"><strong>{task.title}</strong><span><Folder size={13} />{task.category || 'Personal'}<b>·</b><CalendarDays size={13} /><em>{overdue ? `Overdue · ${dateLabel(task)}` : dateLabel(task)}</em></span></div>
    <span className={`tasks-priority priority-${(task.priority || 'normal').toLowerCase()}`}>{task.priority || 'Normal'}</span>
    <div className="tasks-row-actions"><button type="button" title="Edit task" aria-label={`Edit ${task.title}`} onClick={() => onEdit(task)}><Pencil size={15} /></button><button type="button" title="Delete task" aria-label={`Delete ${task.title}`} onClick={() => onDelete(task.id)}><Trash2 size={15} /></button></div>
  </article>;
}
