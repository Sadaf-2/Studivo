import { useState } from 'react';
import { User, Palette, Bell, Shield, Save, Check, Moon, Sun } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { STORAGE_KEYS } from '@/utils/storage';
import { TextField } from '@/components/Forms';

export default function Settings() {
  const { user, updateProfile } = useAuth();
  const { theme, setTheme } = useTheme();
  const [prefs, setPrefs] = useLocalStorage(STORAGE_KEYS.PREFERENCES, {
    notifications: true,
    weeklyReport: true,
    pomodoroTimer: true,
    studyReminders: true,
  });
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '' });
  const [saved, setSaved] = useState(false);

  const handleSave = (ev) => {
    ev.preventDefault();
    updateProfile({ name: form.name, email: form.email });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const togglePref = (key) => setPrefs({ ...prefs, [key]: !prefs[key] });

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="animate-fade-in">
        <h2 className="font-display font-bold text-2xl">Settings</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage your profile, theme, and preferences.</p>
      </div>

      {/* Profile */}
      <form onSubmit={handleSave} className="card p-6 animate-fade-in">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-500/10 flex items-center justify-center">
            <User className="w-5 h-5 text-brand-600 dark:text-brand-400" />
          </div>
          <div>
            <h3 className="font-semibold">Profile</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Update your account information</p>
          </div>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <TextField label="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <TextField label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </div>
        <div className="flex items-center gap-3 mt-5">
          <button type="submit" className="btn-primary"><Save className="w-4 h-4" /> Save changes</button>
          {saved && <span className="flex items-center gap-1 text-sm text-emerald-600 dark:text-emerald-400 animate-fade-in"><Check className="w-4 h-4" /> Saved</span>}
        </div>
      </form>

      {/* Theme */}
      <div className="card p-6 animate-fade-in">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-500/10 flex items-center justify-center">
            <Palette className="w-5 h-5 text-brand-600 dark:text-brand-400" />
          </div>
          <div>
            <h3 className="font-semibold">Appearance</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Choose your preferred theme</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => setTheme('light')}
            className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all ${theme === 'light' ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-500/10' : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'}`}
          >
            <Sun className="w-5 h-5 text-amber-500" />
            <div className="text-left">
              <p className="text-sm font-medium">Light</p>
              <p className="text-xs text-slate-500">Bright & clean</p>
            </div>
            {theme === 'light' && <Check className="w-4 h-4 text-brand-600 ml-auto" />}
          </button>
          <button
            onClick={() => setTheme('dark')}
            className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all ${theme === 'dark' ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-500/10' : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'}`}
          >
            <Moon className="w-5 h-5 text-indigo-500" />
            <div className="text-left">
              <p className="text-sm font-medium">Dark</p>
              <p className="text-xs text-slate-500">Easy on the eyes</p>
            </div>
            {theme === 'dark' && <Check className="w-4 h-4 text-brand-600 ml-auto" />}
          </button>
        </div>
      </div>

      {/* Preferences */}
      <div className="card p-6 animate-fade-in">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-500/10 flex items-center justify-center">
            <Bell className="w-5 h-5 text-brand-600 dark:text-brand-400" />
          </div>
          <div>
            <h3 className="font-semibold">Preferences</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Customize your StudyFlow experience</p>
          </div>
        </div>
        <div className="space-y-1">
          {[
            { key: 'notifications', label: 'Push notifications', desc: 'Get notified about deadlines and reminders' },
            { key: 'weeklyReport', label: 'Weekly report', desc: 'Receive a summary of your study progress' },
            { key: 'pomodoroTimer', label: 'Pomodoro timer', desc: 'Show a 25-minute focus timer on tasks' },
            { key: 'studyReminders', label: 'Study reminders', desc: 'Remind me about scheduled study sessions' },
          ].map((p) => (
            <div key={p.key} className="flex items-center justify-between py-3 border-t border-slate-100 dark:border-slate-800 first:border-0">
              <div>
                <p className="text-sm font-medium">{p.label}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{p.desc}</p>
              </div>
              <button
                onClick={() => togglePref(p.key)}
                className={`relative w-11 h-6 rounded-full transition-colors ${prefs[p.key] ? 'bg-brand-500' : 'bg-slate-300 dark:bg-slate-700'}`}
                aria-label={`Toggle ${p.label}`}
              >
                <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${prefs[p.key] ? 'translate-x-5' : ''}`} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Danger zone */}
      <div className="card p-6 animate-fade-in border-rose-200 dark:border-rose-500/20">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-500/10 flex items-center justify-center">
            <Shield className="w-5 h-5 text-rose-500" />
          </div>
          <div>
            <h3 className="font-semibold text-rose-600 dark:text-rose-400">Data</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Your data is stored locally on this device</p>
          </div>
        </div>
        <button
          onClick={() => {
            if (confirm('Clear all your study data (tasks, subjects, notes, events)? This cannot be undone.')) {
              Object.values(STORAGE_KEYS).forEach((k) => { if (k !== STORAGE_KEYS.USER && k !== STORAGE_KEYS.THEME && k !== STORAGE_KEYS.USERS) localStorage.removeItem(k); });
              window.location.reload();
            }
          }}
          className="btn-danger"
        >
          Clear all study data
        </button>
      </div>
    </div>
  );
}
