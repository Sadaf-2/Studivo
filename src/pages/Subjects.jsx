import { useState, useMemo } from 'react';
import { Plus, BookOpen, Search } from 'lucide-react';
import SubjectCard from '@/components/SubjectCard';
import Modal from '@/components/Modal';
import EmptyState from '@/components/EmptyState';
import { TextField, TextArea } from '@/components/Forms';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { STORAGE_KEYS } from '@/utils/storage';
import { uid, todayISO } from '@/utils/helpers';

const emptySubject = { name: '', description: '', examDate: '' };

export default function Subjects() {
  const [subjects, setSubjects] = useLocalStorage(STORAGE_KEYS.SUBJECTS, []);
  const [tasks] = useLocalStorage(STORAGE_KEYS.TASKS, []);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptySubject);
  const [errors, setErrors] = useState({});
  const [search, setSearch] = useState('');

  const openAdd = () => {
    setForm(emptySubject);
    setErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const e = {};
    if (!form.name) e.name = 'Subject name is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    const newSubject = { ...form, id: uid('subj'), progress: 0, createdAt: new Date().toISOString() };
    setSubjects([newSubject, ...subjects]);
    setModalOpen(false);
  };

  const handleDelete = (id) => {
    setSubjects(subjects.filter((s) => s.id !== id));
  };

  const handleAddTask = (subject) => {
    // navigate to tasks with a preselected subject via state
    window.location.hash = `#/tasks?subject=${encodeURIComponent(subject.name)}`;
  };

  const enriched = useMemo(() => {
    return subjects
      .filter((s) => (search ? s.name.toLowerCase().includes(search.toLowerCase()) : true))
      .map((s) => {
        const subjectTasks = tasks.filter((t) => t.subject === s.name);
        const done = subjectTasks.filter((t) => t.status === 'completed').length;
        const progress = subjectTasks.length > 0 ? Math.round((done / subjectTasks.length) * 100) : s.progress || 0;
        return { ...s, progress, taskCount: subjectTasks.length };
      });
  }, [subjects, tasks, search]);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 animate-fade-in">
        <div>
          <h2 className="font-display font-bold text-2xl">Subjects</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{subjects.length} subjects · track your progress per topic</p>
        </div>
        <button onClick={openAdd} className="btn-primary"><Plus className="w-4 h-4" /> Add subject</button>
      </div>

      {subjects.length > 0 && (
        <div className="card p-4 animate-fade-in">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input className="input pl-10" placeholder="Search subjects…" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </div>
      )}

      {enriched.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={BookOpen}
            title={subjects.length === 0 ? 'No subjects yet' : 'No matching subjects'}
            description={subjects.length === 0 ? 'Add your subjects to start tracking progress and exam dates.' : 'Try a different search.'}
            action={subjects.length === 0 ? <button onClick={openAdd} className="btn-primary"><Plus className="w-4 h-4" /> Add subject</button> : null}
          />
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {enriched.map((s, i) => (
            <SubjectCard key={s.id} subject={s} index={i} onAddTask={handleAddTask} onDelete={handleDelete} />
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add subject"
        footer={
          <>
            <button onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleSave} className="btn-primary">Add subject</button>
          </>
        }
      >
        <form onSubmit={handleSave} className="space-y-4">
          <TextField label="Subject name" placeholder="e.g. Organic Chemistry" value={form.name} error={errors.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <TextField label="Exam date (optional)" type="date" value={form.examDate} onChange={(e) => setForm({ ...form, examDate: e.target.value })} />
          <TextArea label="Description (optional)" placeholder="Topics, syllabus, notes…" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} />
        </form>
      </Modal>
    </div>
  );
}
