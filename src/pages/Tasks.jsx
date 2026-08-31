import { useState, useMemo } from 'react';
import { Plus, ListTodo, Search, Filter } from 'lucide-react';
import TaskCard from '@/components/TaskCard';
import Modal from '@/components/Modal';
import EmptyState from '@/components/EmptyState';
import { TextField, TextArea, SelectField } from '@/components/Forms';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { STORAGE_KEYS } from '@/utils/storage';
import { uid, todayISO } from '@/utils/helpers';

const emptyTask = {
  title: '',
  subject: '',
  deadline: todayISO(),
  priority: 'medium',
  status: 'pending',
  notes: '',
};

export default function Tasks() {
  const [tasks, setTasks] = useLocalStorage(STORAGE_KEYS.TASKS, []);
  const [subjects] = useLocalStorage(STORAGE_KEYS.SUBJECTS, []);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyTask);
  const [errors, setErrors] = useState({});
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');

  const openAdd = () => {
    setEditing(null);
    setForm(emptyTask);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (task) => {
    setEditing(task);
    setForm({ ...emptyTask, ...task });
    setErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const e = {};
    if (!form.title) e.title = 'Title is required';
    if (!form.deadline) e.deadline = 'Deadline is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    if (editing) {
      setTasks(tasks.map((t) => (t.id === editing.id ? { ...t, ...form, updatedAt: new Date().toISOString() } : t)));
    } else {
      const newTask = { ...form, id: uid('task'), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
      setTasks([newTask, ...tasks]);
    }
    setModalOpen(false);
  };

  const toggleComplete = (task) => {
    const status = task.status === 'completed' ? 'pending' : 'completed';
    setTasks(tasks.map((t) => (t.id === task.id ? { ...t, status, completedDate: status === 'completed' ? todayISO() : null, updatedAt: new Date().toISOString() } : t)));
  };

  const handleDelete = (id) => {
    setTasks(tasks.filter((t) => t.id !== id));
  };

  const filtered = useMemo(() => {
    return tasks
      .filter((t) => (search ? t.title.toLowerCase().includes(search.toLowerCase()) || (t.subject || '').toLowerCase().includes(search.toLowerCase()) : true))
      .filter((t) => (filterStatus === 'all' ? true : t.status === filterStatus))
      .filter((t) => (filterPriority === 'all' ? true : t.priority === filterPriority))
      .sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
  }, [tasks, search, filterStatus, filterPriority]);

  const counts = useMemo(() => ({
    total: tasks.length,
    completed: tasks.filter((t) => t.status === 'completed').length,
    pending: tasks.filter((t) => t.status !== 'completed').length,
  }), [tasks]);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 animate-fade-in">
        <div>
          <h2 className="font-display font-bold text-2xl">Tasks</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{counts.total} total · {counts.completed} completed · {counts.pending} pending</p>
        </div>
        <button onClick={openAdd} className="btn-primary"><Plus className="w-4 h-4" /> Add task</button>
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-col sm:flex-row gap-3 animate-fade-in">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input className="input pl-10" placeholder="Search tasks…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-3">
          <select className="input" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="all">All status</option>
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
          <select className="input" value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)}>
            <option value="all">All priority</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={ListTodo}
            title={tasks.length === 0 ? 'No tasks yet' : 'No matching tasks'}
            description={tasks.length === 0 ? 'Create your first study task to get organized.' : 'Try adjusting your filters.'}
            action={tasks.length === 0 ? <button onClick={openAdd} className="btn-primary"><Plus className="w-4 h-4" /> Add task</button> : null}
          />
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((t) => (
            <TaskCard key={t.id} task={t} onToggle={toggleComplete} onEdit={openEdit} onDelete={handleDelete} />
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit task' : 'Add task'}
        footer={
          <>
            <button onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleSave} className="btn-primary">{editing ? 'Save changes' : 'Add task'}</button>
          </>
        }
      >
        <form onSubmit={handleSave} className="space-y-4">
          <TextField label="Task title" placeholder="e.g. Review Chapter 5" value={form.title} error={errors.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <div className="grid sm:grid-cols-2 gap-4">
            <SelectField label="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })}>
              <option value="">No subject</option>
              {subjects.map((s) => <option key={s.id} value={s.name}>{s.name}</option>)}
            </SelectField>
            <TextField label="Deadline" type="date" value={form.deadline} error={errors.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <SelectField label="Priority" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </SelectField>
            <SelectField label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </SelectField>
          </div>
          <TextArea label="Notes (optional)" placeholder="Add any details…" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={3} />
        </form>
      </Modal>
    </div>
  );
}
