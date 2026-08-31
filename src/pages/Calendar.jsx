import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Plus, CalendarDays, Trash2, X } from 'lucide-react';
import Modal from '@/components/Modal';
import EmptyState from '@/components/EmptyState';
import { TextField, SelectField } from '@/components/Forms';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { STORAGE_KEYS } from '@/utils/storage';
import { uid, formatDate, getMonthMatrix, todayISO } from '@/utils/helpers';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const EVENT_TONES = {
  study: 'bg-brand-500',
  exam: 'bg-rose-500',
  assignment: 'bg-amber-500',
  reminder: 'bg-emerald-500',
};

const emptyEvent = { title: '', date: todayISO(), type: 'study', notes: '' };

export default function Calendar() {
  const [events, setEvents] = useLocalStorage(STORAGE_KEYS.EVENTS, []);
  const [tasks] = useLocalStorage(STORAGE_KEYS.TASKS, []);
  const [subjects] = useLocalStorage(STORAGE_KEYS.SUBJECTS, []);
  const [cursor, setCursor] = useState(() => {
    const d = new Date();
    return { year: d.getFullYear(), month: d.getMonth() };
  });
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyEvent);
  const [selectedDay, setSelectedDay] = useState(null);

  // Merge calendar events + task deadlines + subject exam dates
  const allEvents = useMemo(() => {
    const merged = [...events];
    tasks.forEach((t) => {
      if (t.deadline) merged.push({ id: `task_${t.id}`, title: t.title, date: t.deadline, type: 'reminder', source: 'task' });
    });
    subjects.forEach((s) => {
      if (s.examDate) merged.push({ id: `exam_${s.id}`, title: `${s.name} exam`, date: s.examDate, type: 'exam', source: 'subject' });
    });
    return merged;
  }, [events, tasks, subjects]);

  const eventsByDate = useMemo(() => {
    const map = {};
    allEvents.forEach((e) => {
      (map[e.date] = map[e.date] || []).push(e);
    });
    return map;
  }, [allEvents]);

  const cells = useMemo(() => getMonthMatrix(cursor.year, cursor.month), [cursor]);

  const prevMonth = () => setCursor((c) => (c.month === 0 ? { year: c.year - 1, month: 11 } : { ...c, month: c.month - 1 }));
  const nextMonth = () => setCursor((c) => (c.month === 11 ? { year: c.year + 1, month: 0 } : { ...c, month: c.month + 1 }));

  const openAdd = (dateStr) => {
    setForm({ ...emptyEvent, date: dateStr || todayISO() });
    setModalOpen(true);
  };

  const handleSave = (ev) => {
    ev.preventDefault();
    if (!form.title) return;
    setEvents([...events, { ...form, id: uid('evt'), createdAt: new Date().toISOString() }]);
    setModalOpen(false);
  };

  const handleDelete = (id) => {
    setEvents(events.filter((e) => e.id !== id));
  };

  const todayStr = todayISO();

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 animate-fade-in">
        <div>
          <h2 className="font-display font-bold text-2xl">Calendar</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Your study events, exams, and deadlines at a glance</p>
        </div>
        <button onClick={() => openAdd()} className="btn-primary"><Plus className="w-4 h-4" /> Add event</button>
      </div>

      <div className="card p-4 sm:p-6 animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display font-bold text-lg">{MONTHS[cursor.month]} {cursor.year}</h3>
          <div className="flex items-center gap-1">
            <button onClick={prevMonth} className="btn-ghost rounded-lg p-2"><ChevronLeft className="w-5 h-5" /></button>
            <button onClick={nextMonth} className="btn-ghost rounded-lg p-2"><ChevronRight className="w-5 h-5" /></button>
          </div>
        </div>

        {/* Weekday header */}
        <div className="grid grid-cols-7 gap-1 mb-1">
          {WEEKDAYS.map((d) => (
            <div key={d} className="text-center text-xs font-semibold text-slate-500 dark:text-slate-400 py-2">{d}</div>
          ))}
        </div>

        {/* Days */}
        <div className="grid grid-cols-7 gap-1">
          {cells.map((day, i) => {
            if (day === null) return <div key={`empty-${i}`} />;
            const dateStr = `${cursor.year}-${String(cursor.month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const dayEvents = eventsByDate[dateStr] || [];
            const isToday = dateStr === todayStr;
            return (
              <button
                key={dateStr}
                onClick={() => setSelectedDay({ dateStr, day, events: dayEvents })}
                className={`relative min-h-[72px] sm:min-h-[96px] p-1.5 rounded-xl text-left border transition-all hover:bg-slate-50 dark:hover:bg-slate-800/50 ${
                  isToday ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-500/10' : 'border-slate-100 dark:border-slate-800'
                }`}
              >
                <span className={`text-xs font-medium ${isToday ? 'text-brand-600 dark:text-brand-400' : 'text-slate-600 dark:text-slate-300'}`}>{day}</span>
                <div className="mt-1 space-y-0.5">
                  {dayEvents.slice(0, 3).map((e) => (
                    <div key={e.id} className="flex items-center gap-1 text-[10px] truncate">
                      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${EVENT_TONES[e.type] || 'bg-slate-400'}`} />
                      <span className="truncate text-slate-600 dark:text-slate-300">{e.title}</span>
                    </div>
                  ))}
                  {dayEvents.length > 3 && <span className="text-[10px] text-slate-400">+{dayEvents.length - 3} more</span>}
                </div>
              </button>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-4 mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
          {Object.entries(EVENT_TONES).map(([type, cls]) => (
            <span key={type} className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <span className={`w-2.5 h-2.5 rounded-full ${cls}`} /> {type.charAt(0).toUpperCase() + type.slice(1)}
            </span>
          ))}
        </div>
      </div>

      {/* Day detail modal */}
      <Modal open={!!selectedDay} onClose={() => setSelectedDay(null)} title={selectedDay ? formatDate(selectedDay.dateStr) : ''}>
        {selectedDay && (
          <div className="space-y-3">
            {selectedDay.events.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">No events on this day.</p>
            ) : (
              selectedDay.events.map((e) => (
                <div key={e.id} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                  <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${EVENT_TONES[e.type] || 'bg-slate-400'}`} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{e.title}</p>
                    <p className="text-xs text-slate-500 capitalize">{e.type}{e.source ? ` · from ${e.source}` : ''}</p>
                  </div>
                  {!e.source && (
                    <button onClick={() => { handleDelete(e.id); setSelectedDay({ ...selectedDay, events: selectedDay.events.filter((x) => x.id !== e.id) }); }} className="btn-ghost rounded-lg p-1.5 hover:text-rose-600">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))
            )}
            <button onClick={() => { openAdd(selectedDay.dateStr); setSelectedDay(null); }} className="btn-secondary w-full"><Plus className="w-4 h-4" /> Add event on this day</button>
          </div>
        )}
      </Modal>

      {/* Add event modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add event"
        footer={
          <>
            <button onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleSave} className="btn-primary">Add event</button>
          </>
        }
      >
        <form onSubmit={handleSave} className="space-y-4">
          <TextField label="Event title" placeholder="e.g. Calculus revision session" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <div className="grid sm:grid-cols-2 gap-4">
            <TextField label="Date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            <SelectField label="Type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="study">Study</option>
              <option value="exam">Exam</option>
              <option value="assignment">Assignment</option>
              <option value="reminder">Reminder</option>
            </SelectField>
          </div>
        </form>
      </Modal>
    </div>
  );
}
