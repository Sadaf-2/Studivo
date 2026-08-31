import { Pencil, Trash2, Check, Clock, Flag } from 'lucide-react';
import { PRIORITY, STATUS } from '@/utils/constants';
import { relativeDeadline } from '@/utils/helpers';

const toneMap = {
  error: 'text-rose-600 dark:text-rose-400',
  warning: 'text-amber-600 dark:text-amber-400',
  info: 'text-blue-600 dark:text-blue-400',
  neutral: 'text-slate-500 dark:text-slate-400',
};

export default function TaskCard({ task, onToggle, onEdit, onDelete }) {
  const priority = PRIORITY[task.priority] || PRIORITY.medium;
  const status = STATUS[task.status] || STATUS.pending;
  const deadline = relativeDeadline(task.deadline);
  const done = task.status === 'completed';

  return (
    <div className={`card p-4 animate-fade-in ${done ? 'opacity-60' : ''}`}>
      <div className="flex items-start gap-3">
        <button
          onClick={() => onToggle(task)}
          className={`mt-0.5 w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-all ${
            done ? 'bg-emerald-500 border-emerald-500' : 'border-slate-300 dark:border-slate-600 hover:border-brand-500'
          }`}
          aria-label="Toggle complete"
        >
          {done && <Check className="w-3.5 h-3.5 text-white" />}
        </button>

        <div className="min-w-0 flex-1">
          <p className={`font-medium text-sm ${done ? 'line-through' : ''}`}>{task.title}</p>
          {task.subject && (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{task.subject}</p>
          )}
          <div className="flex flex-wrap items-center gap-2 mt-2">
            <span className={`badge ${priority.classes}`}>
              <Flag className="w-3 h-3" /> {priority.label}
            </span>
            <span className={`badge ${status.classes}`}>{status.label}</span>
            {task.deadline && (
              <span className={`inline-flex items-center gap-1 text-xs font-medium ${toneMap[deadline.tone]}`}>
                <Clock className="w-3 h-3" /> {deadline.label}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button onClick={() => onEdit(task)} className="btn-ghost rounded-lg p-1.5" aria-label="Edit task">
            <Pencil className="w-4 h-4" />
          </button>
          <button onClick={() => onDelete(task.id)} className="btn-ghost rounded-lg p-1.5 hover:text-rose-600 dark:hover:text-rose-400" aria-label="Delete task">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
