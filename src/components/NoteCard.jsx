import { Pencil, Trash2, Clock } from 'lucide-react';
import { formatDate } from '@/utils/helpers';

export default function NoteCard({ note, onEdit, onDelete, onClick }) {
  return (
    <div className="card card-hover p-5 animate-fade-in-scale flex flex-col h-full">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold text-base line-clamp-2 cursor-pointer hover:text-brand-600 dark:hover:text-brand-400 transition-colors" onClick={onClick}>
          {note.title || 'Untitled note'}
        </h3>
        <div className="flex items-center gap-1 shrink-0">
          <button onClick={() => onEdit(note)} className="btn-ghost rounded-lg p-1.5" aria-label="Edit note">
            <Pencil className="w-4 h-4" />
          </button>
          <button onClick={() => onDelete(note.id)} className="btn-ghost rounded-lg p-1.5 hover:text-rose-600 dark:hover:text-rose-400" aria-label="Delete note">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
      <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 line-clamp-4 flex-1">{note.content || 'No content'}</p>
      <div className="flex items-center gap-1.5 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-400 dark:text-slate-500">
        <Clock className="w-3 h-3" />
        {formatDate(note.updatedAt || note.createdAt)}
      </div>
    </div>
  );
}
