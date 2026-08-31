import { useState, useMemo } from 'react';
import { Plus, StickyNote, Search } from 'lucide-react';
import NoteCard from '@/components/NoteCard';
import Modal from '@/components/Modal';
import EmptyState from '@/components/EmptyState';
import { TextField, TextArea } from '@/components/Forms';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { STORAGE_KEYS } from '@/utils/storage';
import { uid } from '@/utils/helpers';

const emptyNote = { title: '', content: '' };

export default function Notes() {
  const [notes, setNotes] = useLocalStorage(STORAGE_KEYS.NOTES, []);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyNote);
  const [errors, setErrors] = useState({});
  const [search, setSearch] = useState('');

  const openAdd = () => {
    setEditing(null);
    setForm(emptyNote);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (note) => {
    setEditing(note);
    setForm({ title: note.title, content: note.content });
    setErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const e = {};
    if (!form.title) e.title = 'Title is required';
    if (!form.content) e.content = 'Content is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    if (editing) {
      setNotes(notes.map((n) => (n.id === editing.id ? { ...n, ...form, updatedAt: new Date().toISOString() } : n)));
    } else {
      const now = new Date().toISOString();
      setNotes([{ ...form, id: uid('note'), createdAt: now, updatedAt: now }, ...notes]);
    }
    setModalOpen(false);
  };

  const handleDelete = (id) => {
    setNotes(notes.filter((n) => n.id !== id));
  };

  const filtered = useMemo(() => {
    if (!search) return notes;
    const q = search.toLowerCase();
    return notes.filter((n) => n.title.toLowerCase().includes(q) || (n.content || '').toLowerCase().includes(q));
  }, [notes, search]);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 animate-fade-in">
        <div>
          <h2 className="font-display font-bold text-2xl">Notes</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{notes.length} notes · capture and search your study notes</p>
        </div>
        <button onClick={openAdd} className="btn-primary"><Plus className="w-4 h-4" /> Add note</button>
      </div>

      {notes.length > 0 && (
        <div className="card p-4 animate-fade-in">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input className="input pl-10" placeholder="Search notes by title or content…" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={StickyNote}
            title={notes.length === 0 ? 'No notes yet' : 'No matching notes'}
            description={notes.length === 0 ? 'Create your first note to keep your study material organized.' : 'Try a different search.'}
            action={notes.length === 0 ? <button onClick={openAdd} className="btn-primary"><Plus className="w-4 h-4" /> Add note</button> : null}
          />
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((n) => (
            <NoteCard key={n.id} note={n} onEdit={openEdit} onDelete={handleDelete} onClick={() => openEdit(n)} />
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit note' : 'Add note'}
        footer={
          <>
            <button onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleSave} className="btn-primary">{editing ? 'Save changes' : 'Add note'}</button>
          </>
        }
      >
        <form onSubmit={handleSave} className="space-y-4">
          <TextField label="Title" placeholder="Note title" value={form.title} error={errors.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <TextArea label="Content" placeholder="Write your note…" value={form.content} error={errors.content} onChange={(e) => setForm({ ...form, content: e.target.value })} rows={6} />
        </form>
      </Modal>
    </div>
  );
}
