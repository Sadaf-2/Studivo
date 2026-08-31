import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock, CheckCircle2, ListTodo, Flame, ArrowRight,
  CalendarClock, Activity, BookOpen, Sparkles,
} from 'lucide-react';
import DashboardCard from '@/components/DashboardCard';
import { AreaProgressChart } from '@/components/ProgressChart';
import EmptyState from '@/components/EmptyState';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { STORAGE_KEYS } from '@/utils/storage';
import { useAuth } from '@/hooks/useAuth';
import { relativeDeadline, formatDate, todayISO } from '@/utils/helpers';

export default function Dashboard() {
  const { user } = useAuth();
  const [tasks] = useLocalStorage(STORAGE_KEYS.TASKS, []);
  const [subjects] = useLocalStorage(STORAGE_KEYS.SUBJECTS, []);
  const [activities] = useLocalStorage(STORAGE_KEYS.ACTIVITIES, []);

  const stats = useMemo(() => {
    const completed = tasks.filter((t) => t.status === 'completed').length;
    const pending = tasks.filter((t) => t.status !== 'completed').length;
    const todayTasks = tasks.filter((t) => t.deadline === todayISO());
    const streak = computeStreak(tasks);
    const totalHours = tasks
      .filter((t) => t.status === 'completed')
      .reduce((s, t) => s + (t.hoursSpent || 2), 0);
    return { completed, pending, todayTasks, streak, totalHours };
  }, [tasks]);

  const weeklyData = useMemo(() => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const today = new Date().getDay();
    const idx = today === 0 ? 6 : today - 1;
    return days.map((d, i) => {
      const offset = i - idx;
      const date = new Date();
      date.setDate(date.getDate() + offset);
      const iso = date.toISOString().slice(0, 10);
      const hours = tasks
        .filter((t) => t.status === 'completed' && (t.completedDate || t.deadline) === iso)
        .reduce((s, t) => s + (t.hoursSpent || 2), 0);
      return { day: d, hours };
    });
  }, [tasks]);

  const upcomingExams = useMemo(() => {
    return subjects
      .filter((s) => s.examDate)
      .map((s) => ({ ...s, days: relativeDeadline(s.examDate) }))
      .filter((s) => s.days.tone !== 'neutral' || true)
      .sort((a, b) => new Date(a.examDate) - new Date(b.examDate))
      .slice(0, 4);
  }, [subjects]);

  const recentActivities = useMemo(() => {
    const acts = [...activities].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);
    if (acts.length > 0) return acts;
    // derive from tasks
    return tasks
      .filter((t) => t.status === 'completed')
      .sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt))
      .slice(0, 5)
      .map((t) => ({ id: t.id, text: `Completed "${t.title}"`, createdAt: t.updatedAt || t.createdAt }));
  }, [activities, tasks]);

  return (
    <div className="space-y-6">
      <div className="animate-fade-in">
        <h2 className="font-display font-bold text-2xl">Welcome back, {user?.name?.split(' ')[0] || 'Student'} 👋</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Here's your study overview for today.</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <DashboardCard icon={Clock} label="Total study hours" value={`${stats.totalHours}h`} trend={12} tone="brand" />
        <DashboardCard icon={CheckCircle2} label="Completed tasks" value={stats.completed} trend={8} tone="emerald" />
        <DashboardCard icon={ListTodo} label="Pending tasks" value={stats.pending} trend={-4} tone="amber" />
        <DashboardCard icon={Flame} label="Study streak" value={`${stats.streak} days`} sublabel="Keep it going!" tone="rose" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Weekly chart */}
        <div className="card p-5 lg:col-span-2 animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold">Weekly study hours</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Hours completed each day this week</p>
            </div>
            <Link to="/progress" className="btn-ghost text-xs">View all <ArrowRight className="w-3 h-3" /></Link>
          </div>
          <AreaProgressChart data={weeklyData} />
        </div>

        {/* Today's schedule */}
        <div className="card p-5 animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Today's schedule</h3>
            <span className="badge bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-400">{stats.todayTasks.length} tasks</span>
          </div>
          {stats.todayTasks.length === 0 ? (
            <EmptyState icon={CalendarClock} title="No tasks today" description="Enjoy your day or add a new task." />
          ) : (
            <div className="space-y-2">
              {stats.todayTasks.slice(0, 5).map((t) => (
                <div key={t.id} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                  <div className="w-2 h-2 rounded-full bg-brand-500" />
                  <span className="text-sm flex-1 truncate">{t.title}</span>
                  <span className="text-xs text-slate-400">{t.subject}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Upcoming exams */}
        <div className="card p-5 animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Upcoming exams</h3>
            <Link to="/calendar" className="btn-ghost text-xs">Calendar <ArrowRight className="w-3 h-3" /></Link>
          </div>
          {upcomingExams.length === 0 ? (
            <EmptyState icon={BookOpen} title="No exams scheduled" description="Add exam dates to your subjects to see them here." />
          ) : (
            <div className="space-y-2">
              {upcomingExams.map((s) => (
                <div key={s.id} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-rose-500 to-rose-600 flex items-center justify-center text-white text-xs font-bold">
                    {s.days.days < 0 ? 'DUE' : `${s.days.days}d`}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{s.name}</p>
                    <p className="text-xs text-slate-500">{formatDate(s.examDate)}</p>
                  </div>
                  <span className={`badge ${s.days.tone === 'error' ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400' : 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400'}`}>{s.days.label}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent activity */}
        <div className="card p-5 animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Recent activity</h3>
            <Activity className="w-4 h-4 text-slate-400" />
          </div>
          {recentActivities.length === 0 ? (
            <EmptyState icon={Activity} title="No activity yet" description="Complete tasks to see your activity here." />
          ) : (
            <div className="space-y-3">
              {recentActivities.map((a) => (
                <div key={a.id} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-500/15 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm">{a.text}</p>
                    <p className="text-xs text-slate-400">{formatDate(a.createdAt)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* CTA banner */}
      <div className="card p-6 bg-gradient-to-br from-brand-600 to-accent-600 border-0 text-white animate-fade-in-scale">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Sparkles className="w-8 h-8 shrink-0" />
            <div>
              <h3 className="font-semibold text-lg">Need a study plan?</h3>
              <p className="text-white/80 text-sm">Let AI build a personalized timetable for your next exam.</p>
            </div>
          </div>
          <Link to="/planner" className="btn bg-white text-brand-700 hover:bg-slate-50 px-5 py-2.5 text-sm">Generate plan <ArrowRight className="w-4 h-4" /></Link>
        </div>
      </div>
    </div>
  );
}

function computeStreak(tasks) {
  // Count consecutive days (ending today or yesterday) with a completed task.
  const completedDays = new Set(
    tasks
      .filter((t) => t.status === 'completed' && (t.completedDate || t.deadline))
      .map((t) => t.completedDate || t.deadline)
  );
  let streak = 0;
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  // allow streak to count from yesterday if nothing completed today yet
  if (!completedDays.has(d.toISOString().slice(0, 10))) {
    d.setDate(d.getDate() - 1);
    if (!completedDays.has(d.toISOString().slice(0, 10))) return 0;
  }
  while (completedDays.has(d.toISOString().slice(0, 10))) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}
