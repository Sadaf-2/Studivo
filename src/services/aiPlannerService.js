import { DIFFICULTY } from '@/utils/constants';
import { uid, daysUntil, formatDate } from '@/utils/helpers';

// Simulated AI study planner. Generates a personalized timetable from
// the user's inputs using deterministic heuristics (no external API key needed).

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

export async function generatePlan(input) {
  await delay(1400);

  const {
    subject,
    examDate,
    availableHoursPerDay,
    difficulty = 'medium',
    learningGoals = '',
  } = input;

  const days = Math.max(1, daysUntil(examDate));
  const mult = DIFFICULTY[difficulty]?.multiplier ?? 1.4;
  const dailyHours = Math.max(0.5, Number(availableHoursPerDay) || 2);

  const goals = learningGoals
    .split('\n')
    .map((g) => g.trim())
    .filter(Boolean);

  // Build priority topics from goals + generic fallbacks
  const topicTitles = goals.length > 0 ? goals : defaultTopics(subject);
  const priorityTopics = topicTitles.map((g, i) => ({
    id: uid('topic'),
    title: g,
    priority: i < 2 ? 'high' : i < 4 ? 'medium' : 'low',
    estimatedHours: Math.round(dailyHours * mult * (1 - i * 0.08) * 10) / 10,
  }));

  // Build daily study tasks
  const dailyTasks = [];
  const totalSessions = Math.min(days, 30);
  for (let d = 0; d < totalSessions; d++) {
    const date = new Date();
    date.setDate(date.getDate() + d);
    const phase = d < totalSessions * 0.6 ? 'Learn' : d < totalSessions * 0.85 ? 'Practice' : 'Revise';
    const topic = priorityTopics[d % priorityTopics.length]?.title || subject;
    dailyTasks.push({
      id: uid('day'),
      day: d + 1,
      date: date.toISOString().slice(0, 10),
      dateLabel: formatDate(date, { month: 'short', day: 'numeric' }),
      phase,
      topic,
      hours: Math.round(dailyHours * 10) / 10,
      focus: focusForPhase(phase),
    });
  }

  // Revision plan — last 20% of days
  const revisionStart = Math.floor(totalSessions * 0.8);
  const revisionPlan = dailyTasks.slice(revisionStart).map((t) => ({
    day: t.day,
    date: t.dateLabel,
    topic: t.topic,
    method: t.focus,
  }));

  const totalHours = dailyTasks.reduce((s, t) => s + t.hours, 0);

  return {
    id: uid('plan'),
    subject,
    examDate,
    difficulty,
    availableHoursPerDay: dailyHours,
    learningGoals: goals,
    createdAt: new Date().toISOString(),
    summary: {
      totalDays: totalSessions,
      totalHours: Math.round(totalHours * 10) / 10,
      topicsCount: priorityTopics.length,
      difficulty: DIFFICULTY[difficulty]?.label || difficulty,
    },
    priorityTopics,
    dailyTasks,
    revisionPlan,
    tips: studyTips(difficulty),
  };
}

function defaultTopics(subject) {
  return [
    `Core concepts of ${subject}`,
    `Key formulas & definitions`,
    `Worked example problems`,
    `Past exam questions`,
    `Weak-area review`,
    `Full mock test`,
  ];
}

function focusForPhase(phase) {
  switch (phase) {
    case 'Learn':
      return 'Read notes & build concept maps';
    case 'Practice':
      return 'Solve problems & flashcards';
    case 'Revise':
      return 'Active recall & timed mock';
    default:
      return 'Focused study session';
  }
}

function studyTips(difficulty) {
  const base = [
    'Use active recall instead of re-reading notes.',
    'Break sessions into 25-minute focused blocks (Pomodoro).',
    'Teach the concept aloud to lock it in.',
  ];
  if (difficulty === 'hard') {
    base.push('Start with the hardest topic while your energy is highest.');
    base.push('Schedule a full mock exam 3 days before the real one.');
  } else {
    base.push('Review yesterday’s material for 10 minutes before starting.');
  }
  return base;
}
