import { useState } from 'react';
import { Sparkles, CalendarClock, Clock, Target, BookOpen, Wand2, RotateCcw, CheckCircle2, AlertCircle } from 'lucide-react';
import { generatePlan } from '@/services/aiPlannerService';
import { TextField, TextArea, SelectField } from '@/components/Forms';
import EmptyState, { LoadingState } from '@/components/EmptyState';
import { PRIORITY } from '@/utils/constants';
import { formatDate, daysUntil } from '@/utils/helpers';

export default function Planner() {
  const [form, setForm] = useState({
    subject: '',
    examDate: '',
    availableHoursPerDay: '3',
    difficulty: 'medium',
    learningGoals: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState(null);
  const [error, setError] = useState('');

  const validate = () => {
    const e = {};
    if (!form.subject) e.subject = 'Subject is required';
    if (!form.examDate) e.examDate = 'Exam date is required';
    else if (daysUntil(form.examDate) < 1) e.examDate = 'Exam date must be in the future';
    if (!form.availableHoursPerDay || Number(form.availableHoursPerDay) <= 0) e.availableHoursPerDay = 'Enter available hours';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleGenerate = async (ev) => {
    ev.preventDefault();
    setError('');
    if (!validate()) return;
    setLoading(true);
    try {
      const result = await generatePlan(form);
      setPlan(result);
    } catch (err) {
      setError(err.message || 'Failed to generate plan');
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setPlan(null);
    setError('');
  };

  return (
    <div className="space-y-6">
      <div className="animate-fade-in">
        <h2 className="font-display font-bold text-2xl flex items-center gap-2"><Sparkles className="w-6 h-6 text-brand-500" /> AI Study Planner</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Generate a personalized study timetable tailored to your exam and goals.</p>
      </div>

      {!plan && !loading && (
        <form onSubmit={handleGenerate} className="card p-6 max-w-2xl animate-fade-in-scale">
          {error && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 text-sm mb-4">
              <AlertCircle className="w-4 h-4 shrink-0" /> {error}
            </div>
          )}
          <div className="grid sm:grid-cols-2 gap-4">
            <TextField label="Subject name" icon={BookOpen} placeholder="e.g. Organic Chemistry" value={form.subject} error={errors.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
            <TextField label="Exam date" type="date" icon={CalendarClock} value={form.examDate} error={errors.examDate} onChange={(e) => setForm({ ...form, examDate: e.target.value })} />
            <TextField label="Available hours / day" type="number" icon={Clock} placeholder="3" value={form.availableHoursPerDay} error={errors.availableHoursPerDay} onChange={(e) => setForm({ ...form, availableHoursPerDay: e.target.value })} />
            <SelectField label="Difficulty level" value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })}>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </SelectField>
          </div>
          <div className="mt-4">
            <TextArea label="Learning goals (one per line)" placeholder={'Master reaction mechanisms\nPractice spectroscopy\nComplete past papers'} value={form.learningGoals} onChange={(e) => setForm({ ...form, learningGoals: e.target.value })} rows={4} />
          </div>
          <button type="submit" className="btn-primary w-full mt-5 py-3"><Wand2 className="w-4 h-4" /> Generate my study plan</button>
        </form>
      )}

      {loading && (
        <div className="card p-12">
          <LoadingState label="Generating your personalized plan…" />
          <div className="max-w-md mx-auto mt-6 space-y-3">
            {[80, 95, 70].map((w, i) => (
              <div key={i} className="h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-brand-500 to-accent-500 animate-shimmer" style={{ width: `${w}%` }} />
              </div>
            ))}
          </div>
        </div>
      )}

      {plan && !loading && (
        <div className="space-y-6 animate-fade-in">
          {/* Summary */}
          <div className="card p-6 bg-gradient-to-br from-brand-600 to-accent-600 border-0 text-white">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-display font-bold text-xl">{plan.subject}</h3>
                <p className="text-white/80 text-sm mt-1">Exam on {formatDate(plan.examDate)} · {plan.summary.difficulty} difficulty</p>
              </div>
              <button onClick={reset} className="btn bg-white/15 text-white hover:bg-white/25 px-3 py-2 text-sm"><RotateCcw className="w-4 h-4" /> New plan</button>
            </div>
            <div className="grid grid-cols-3 gap-4 mt-6">
              <Stat label="Study days" value={plan.summary.totalDays} />
              <Stat label="Total hours" value={`${plan.summary.totalHours}h`} />
              <Stat label="Priority topics" value={plan.summary.topicsCount} />
            </div>
          </div>

          {/* Priority topics */}
          <div className="card p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2"><Target className="w-5 h-5 text-brand-500" /> Priority topics</h3>
            <div className="grid sm:grid-cols-2 gap-3">
              {plan.priorityTopics.map((t) => {
                const p = PRIORITY[t.priority] || PRIORITY.medium;
                return (
                  <div key={t.id} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                    <span className={`badge ${p.classes}`}>{p.label}</span>
                    <span className="text-sm flex-1">{t.title}</span>
                    <span className="text-xs text-slate-400">{t.estimatedHours}h</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Daily timetable */}
          <div className="card p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2"><CalendarClock className="w-5 h-5 text-brand-500" /> Daily study timetable</h3>
            {plan.dailyTasks.length === 0 ? (
              <EmptyState icon={CalendarClock} title="No sessions generated" />
            ) : (
              <div className="space-y-2">
                {plan.dailyTasks.map((t) => (
                  <div key={t.id} className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <div className="w-10 h-10 rounded-lg bg-brand-50 dark:bg-brand-500/10 text-brand-600 dark:text-brand-400 flex flex-col items-center justify-center shrink-0">
                      <span className="text-[10px] font-medium leading-none">Day</span>
                      <span className="text-sm font-bold leading-none">{t.day}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium truncate">{t.topic}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{t.dateLabel} · {t.focus}</p>
                    </div>
                    <span className={`badge ${phaseBadge(t.phase)}`}>{t.phase}</span>
                    <span className="text-xs text-slate-400 shrink-0">{t.hours}h</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Revision plan + tips */}
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="card p-6">
              <h3 className="font-semibold mb-4 flex items-center gap-2"><RotateCcw className="w-5 h-5 text-brand-500" /> Revision plan</h3>
              {plan.revisionPlan.length === 0 ? (
                <p className="text-sm text-slate-500">No dedicated revision days — your exam is very soon.</p>
              ) : (
                <div className="space-y-2">
                  {plan.revisionPlan.map((r, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span className="text-sm flex-1">{r.topic}</span>
                      <span className="text-xs text-slate-400">{r.date}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="card p-6">
              <h3 className="font-semibold mb-4 flex items-center gap-2"><Sparkles className="w-5 h-5 text-brand-500" /> Study tips</h3>
              <ul className="space-y-2">
                {plan.tips.map((tip, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-500 mt-2 shrink-0" /> {tip}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div>
      <p className="text-2xl font-bold font-display">{value}</p>
      <p className="text-white/70 text-xs">{label}</p>
    </div>
  );
}

function phaseBadge(phase) {
  switch (phase) {
    case 'Learn': return 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-400';
    case 'Practice': return 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400';
    case 'Revise': return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400';
    default: return 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300';
  }
}
