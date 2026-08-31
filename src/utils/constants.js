export const PRIORITY = {
  low: { label: 'Low', classes: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300', dot: 'bg-slate-400' },
  medium: { label: 'Medium', classes: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400', dot: 'bg-amber-500' },
  high: { label: 'High', classes: 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400', dot: 'bg-rose-500' },
};

export const STATUS = {
  pending: { label: 'Pending', classes: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300' },
  'in-progress': { label: 'In Progress', classes: 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-400' },
  completed: { label: 'Completed', classes: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400' },
};

export const DIFFICULTY = {
  easy: { label: 'Easy', multiplier: 1 },
  medium: { label: 'Medium', multiplier: 1.4 },
  hard: { label: 'Hard', multiplier: 1.8 },
};

export const SUBJECT_COLORS = [
  { name: 'blue', classes: 'from-blue-500 to-blue-600', text: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-500' },
  { name: 'emerald', classes: 'from-emerald-500 to-emerald-600', text: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-500' },
  { name: 'amber', classes: 'from-amber-500 to-amber-600', text: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-500' },
  { name: 'rose', classes: 'from-rose-500 to-rose-600', text: 'text-rose-600 dark:text-rose-400', bg: 'bg-rose-500' },
  { name: 'violet', classes: 'from-violet-500 to-violet-600', text: 'text-violet-600 dark:text-violet-400', bg: 'bg-violet-500' },
  { name: 'cyan', classes: 'from-cyan-500 to-cyan-600', text: 'text-cyan-600 dark:text-cyan-400', bg: 'bg-cyan-500' },
];

export function subjectColor(index) {
  return SUBJECT_COLORS[index % SUBJECT_COLORS.length];
}
