import { useNavigate } from 'react-router-dom';
import {
  Sparkles, Brain, CalendarClock, ListTodo, TrendingUp, StickyNote,
  ArrowRight, Check, BookOpen, Target, Zap, ShieldCheck,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function Landing() {
  const navigate = useNavigate();

  const features = [
    { icon: Brain, title: 'AI Study Planner', desc: 'Generate personalized timetables from your exam date, available hours, and goals in seconds.' },
    { icon: ListTodo, title: 'Smart Task Management', desc: 'Create, prioritize, and track study tasks with deadlines and status — all in one place.' },
    { icon: BookOpen, title: 'Subject Tracking', desc: 'Organize subjects, monitor progress per topic, and see where to focus next.' },
    { icon: StickyNote, title: 'Notes Library', desc: 'Capture and search notes instantly. Everything stays synced on your device.' },
    { icon: CalendarClock, title: 'Study Calendar', desc: 'Visualize exams, deadlines, and study sessions on a clean monthly calendar.' },
    { icon: TrendingUp, title: 'Progress Analytics', desc: 'Beautiful charts show weekly hours, completion rates, and productivity trends.' },
  ];

  const steps = [
    { icon: Target, title: 'Set your goals', desc: 'Add your subjects, exam dates, and how many hours you can study each day.' },
    { icon: Sparkles, title: 'Generate your plan', desc: 'Our AI builds a daily timetable with priority topics and a revision schedule.' },
    { icon: TrendingUp, title: 'Track & improve', desc: 'Complete tasks, log hours, and watch your progress grow with live analytics.' },
  ];

  const stats = [
    { value: '12k+', label: 'Students' },
    { value: '340k', label: 'Tasks completed' },
    { value: '4.9/5', label: 'Average rating' },
    { value: '98%', label: 'Stay on track' },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-brand-500/20 rounded-full blur-3xl" />
          <div className="absolute top-20 right-1/4 w-96 h-96 bg-accent-500/20 rounded-full blur-3xl" />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-24 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-50 dark:bg-brand-500/10 text-brand-700 dark:text-brand-400 text-sm font-medium mb-6 animate-fade-in">
            <Sparkles className="w-4 h-4" /> AI-powered study planning
          </div>
          <h1 className="font-display font-extrabold text-4xl sm:text-6xl lg:text-7xl leading-[1.05] max-w-4xl mx-auto animate-fade-in">
            Study smarter with your <span className="text-gradient">personal AI planner</span>
          </h1>
          <p className="mt-6 text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto animate-fade-in">
            StudyFlow turns your exam dates and goals into a personalized daily timetable — with tasks, notes, and progress tracking that keep you on course.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 animate-fade-in">
            <button onClick={() => navigate('/signup')} className="btn-primary text-base px-6 py-3">
              Start planning free <ArrowRight className="w-4 h-4" />
            </button>
            <button onClick={() => navigate('/login')} className="btn-secondary text-base px-6 py-3">Log in</button>
          </div>

          {/* Hero preview card */}
          <div className="mt-16 max-w-4xl mx-auto animate-fade-in-scale">
            <div className="card p-2 shadow-card-hover">
              <div className="rounded-xl bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 p-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                  {[
                    { label: 'Study hours', value: '24h', tone: 'brand' },
                    { label: 'Completed', value: '18', tone: 'emerald' },
                    { label: 'Pending', value: '7', tone: 'amber' },
                    { label: 'Streak', value: '12 days', tone: 'rose' },
                  ].map((c) => (
                    <div key={c.label} className="card p-4 text-left">
                      <p className="text-2xl font-bold font-display">{c.value}</p>
                      <p className="text-xs text-slate-500">{c.label}</p>
                    </div>
                  ))}
                </div>
                <div className="card p-4">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-sm font-semibold">Today's schedule</p>
                    <span className="badge bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-400">3 sessions</span>
                  </div>
                  {['Calculus — Practice problems', 'Physics — Revision', 'Chemistry — Mock test'].map((t, i) => (
                    <div key={t} className="flex items-center gap-3 py-2 border-t border-slate-100 dark:border-slate-800 first:border-0">
                      <div className={`w-2 h-2 rounded-full ${['bg-brand-500', 'bg-emerald-500', 'bg-amber-500'][i]}`} />
                      <span className="text-sm">{t}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-slate-200/70 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <p className="font-display font-extrabold text-3xl text-gradient">{s.value}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl">Everything you need to ace your exams</h2>
          <p className="mt-4 text-slate-600 dark:text-slate-400">A complete productivity platform built for modern students.</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f) => (
            <div key={f.title} className="card card-hover p-6 animate-fade-in-scale">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center shadow-lg mb-4">
                <f.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-semibold text-lg mb-2">{f.title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="bg-slate-50/50 dark:bg-slate-900/30 border-y border-slate-200/70 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl">How it works</h2>
            <p className="mt-4 text-slate-600 dark:text-slate-400">Three steps from chaos to a clear study plan.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {steps.map((s, i) => (
              <div key={s.title} className="relative card p-6 text-center">
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-brand-600 text-white text-sm font-bold flex items-center justify-center">{i + 1}</div>
                <div className="w-14 h-14 rounded-2xl bg-brand-50 dark:bg-brand-500/10 flex items-center justify-center mx-auto mt-2 mb-4">
                  <s.icon className="w-7 h-7 text-brand-600 dark:text-brand-400" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{s.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section id="pricing" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 to-accent-600 p-10 sm:p-16 text-center">
          <div className="absolute inset-0 opacity-20">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full blur-3xl" />
          </div>
          <div className="relative">
            <Zap className="w-10 h-10 text-white mx-auto mb-4" />
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white">Ready to take control of your studies?</h2>
            <p className="mt-4 text-white/80 max-w-xl mx-auto">Join thousands of students who plan smarter and stress less with StudyFlow.</p>
            <button onClick={() => navigate('/signup')} className="mt-8 inline-flex items-center gap-2 bg-white text-brand-700 font-semibold px-6 py-3 rounded-xl hover:bg-slate-50 transition-all active:scale-[0.98]">
              Create your free account <ArrowRight className="w-4 h-4" />
            </button>
            <div className="mt-6 flex items-center justify-center gap-5 text-white/80 text-sm">
              {['No credit card', 'Free forever', 'Private & secure'].map((t) => (
                <span key={t} className="inline-flex items-center gap-1"><Check className="w-4 h-4" /> {t}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
