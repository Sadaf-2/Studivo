import { useMemo } from 'react';
import { TrendingUp, Clock, CheckCircle2, Target, Award } from 'lucide-react';
import DashboardCard from '@/components/DashboardCard';
import { AreaProgressChart, BarProgressChart, DonutChart, RadialProgressChart } from '@/components/ProgressChart';
import EmptyState from '@/components/EmptyState';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { STORAGE_KEYS } from '@/utils/storage';
import { subjectColor } from '@/utils/constants';
import { todayISO } from '@/utils/helpers';

export default function Progress() {
  const [tasks] = useLocalStorage(STORAGE_KEYS.TASKS, []);
  const [subjects] = useLocalStorage(STORAGE_KEYS.SUBJECTS, []);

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

  const totalHours = weeklyData.reduce((s, d) => s + d.hours, 0);
  const completed = tasks.filter((t) => t.status === 'completed').length;
  const pending = tasks.filter((t) => t.status !== 'completed').length;
  const completionRate = tasks.length > 0 ? Math.round((completed / tasks.length) * 100) : 0;

  const subjectProgress = useMemo(() => {
    return subjects.map((s, i) => {
      const subjectTasks = tasks.filter((t) => t.subject === s.name);
      const done = subjectTasks.filter((t) => t.status === 'completed').length;
      const progress = subjectTasks.length > 0 ? Math.round((done / subjectTasks.length) * 100) : 0;
      return { name: s.name, value: progress, fill: ['#3b82f6', '#22c55e', '#eab308', '#ef4444', '#8b5cf6', '#06b6d4'][i % 6] };
    });
  }, [subjects, tasks]);

  const statusData = useMemo(() => [
    { name: 'Completed', value: completed },
    { name: 'Pending', value: pending },
  ], [completed, pending]);

  const priorityData = useMemo(() => {
    const counts = { high: 0, medium: 0, low: 0 };
    tasks.forEach((t) => { counts[t.priority] = (counts[t.priority] || 0) + 1; });
    return [
      { name: 'High', value: counts.high || 0 },
      { name: 'Medium', value: counts.medium || 0 },
      { name: 'Low', value: counts.low || 0 },
    ];
  }, [tasks]);

  if (tasks.length === 0 && subjects.length === 0) {
    return (
      <div className="space-y-6">
        <div className="animate-fade-in">
          <h2 className="font-display font-bold text-2xl">Progress</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Track your study hours, completion, and productivity.</p>
        </div>
        <div className="card"><EmptyState icon={TrendingUp} title="No data yet" description="Add tasks and subjects to start tracking your progress." /></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="animate-fade-in">
        <h2 className="font-display font-bold text-2xl">Progress Analytics</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Track your study hours, completion, and productivity.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <DashboardCard icon={Clock} label="Hours this week" value={`${totalHours}h`} tone="brand" />
        <DashboardCard icon={CheckCircle2} label="Completion rate" value={`${completionRate}%`} tone="emerald" />
        <DashboardCard icon={Target} label="Total tasks" value={tasks.length} tone="amber" />
        <DashboardCard icon={Award} label="Subjects" value={subjects.length} tone="violet" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card p-5 animate-fade-in">
          <h3 className="font-semibold mb-1">Weekly study hours</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Hours completed each day this week</p>
          <AreaProgressChart data={weeklyData} />
        </div>
        <div className="card p-5 animate-fade-in">
          <h3 className="font-semibold mb-1">Task status</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Completed vs pending</p>
          {statusData.every((d) => d.value === 0) ? (
            <EmptyState icon={CheckCircle2} title="No task data" />
          ) : (
            <DonutChart data={statusData} />
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card p-5 animate-fade-in">
          <h3 className="font-semibold mb-1">Tasks by priority</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">How your tasks are distributed</p>
          <BarProgressChart data={priorityData} />
        </div>
        <div className="card p-5 animate-fade-in">
          <h3 className="font-semibold mb-1">Subject progress</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Completion percentage per subject</p>
          {subjectProgress.length === 0 ? (
            <EmptyState icon={Target} title="No subjects yet" />
          ) : (
            <RadialProgressChart data={subjectProgress} />
          )}
        </div>
      </div>

      {/* Subject list */}
      {subjects.length > 0 && (
        <div className="card p-5 animate-fade-in">
          <h3 className="font-semibold mb-4">Subject breakdown</h3>
          <div className="space-y-3">
            {subjects.map((s, i) => {
              const color = subjectColor(i);
              const subjectTasks = tasks.filter((t) => t.subject === s.name);
              const done = subjectTasks.filter((t) => t.status === 'completed').length;
              const progress = subjectTasks.length > 0 ? Math.round((done / subjectTasks.length) * 100) : 0;
              return (
                <div key={s.id}>
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="font-medium">{s.name}</span>
                    <span className="text-slate-500">{done}/{subjectTasks.length} · {progress}%</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div className={`h-full rounded-full bg-gradient-to-r ${color.classes} transition-all duration-500`} style={{ width: `${progress}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
