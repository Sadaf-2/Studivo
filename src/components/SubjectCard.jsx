import { Trash2, BookOpen, Plus } from 'lucide-react';
import { subjectColor } from '@/utils/constants';

export default function SubjectCard({ subject, index, onAddTask, onDelete }) {
  const color = subjectColor(index);
  const progress = subject.progress || 0;
  const taskCount = subject.taskCount || 0;

  return (
    <div className="card card-hover overflow-hidden animate-fade-in-scale">
      <div className={`h-2 bg-gradient-to-r ${color.classes}`} />
      <div className="p-5">
        <div className="flex items-start justify-between">
          <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${color.classes} flex items-center justify-center shadow-lg`}>
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <button onClick={() => onDelete(subject.id)} className="btn-ghost rounded-lg p-1.5 hover:text-rose-600 dark:hover:text-rose-400" aria-label="Delete subject">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
        <h3 className="mt-4 font-semibold text-base">{subject.name}</h3>
        {subject.description && <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{subject.description}</p>}

        <div className="mt-4">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-slate-500 dark:text-slate-400">Progress</span>
            <span className={`font-semibold ${color.text}`}>{progress}%</span>
          </div>
          <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div className={`h-full rounded-full bg-gradient-to-r ${color.classes} transition-all duration-500`} style={{ width: `${progress}%` }} />
          </div>
        </div>

        <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <span className="text-xs text-slate-500 dark:text-slate-400">{taskCount} tasks</span>
          <button onClick={() => onAddTask(subject)} className="btn-ghost rounded-lg text-xs px-2 py-1.5">
            <Plus className="w-3.5 h-3.5" /> Add task
          </button>
        </div>
      </div>
    </div>
  );
}
