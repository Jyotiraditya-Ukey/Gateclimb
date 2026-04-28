export const SUBJECTS = [
  { id: 'dsa', name: 'Data Structures & Algorithms', short: 'DSA', icon: '🌳', color: '#00f5ff' },
  { id: 'os', name: 'Operating Systems', short: 'OS', icon: '⚙️', color: '#a855f7' },
  { id: 'dbms', name: 'Database Management', short: 'DBMS', icon: '🗄️', color: '#10b981' },
  { id: 'cn', name: 'Computer Networks', short: 'CN', icon: '🌐', color: '#f97316' },
  { id: 'toc', name: 'Theory of Computation', short: 'TOC', icon: '🤖', color: '#fbbf24' },
  { id: 'coa', name: 'Computer Organization', short: 'COA', icon: '💻', color: '#ef4444' },
  { id: 'compiler', name: 'Compiler Design', short: 'Compiler', icon: '⚡', color: '#06b6d4' },
  { id: 'digital', name: 'Digital Logic', short: 'Digital', icon: '🔌', color: '#84cc16' },
  { id: 'discrete', name: 'Discrete Mathematics', short: 'Discrete', icon: '∑', color: '#ec4899' },
  { id: 'engmath', name: 'Engineering Mathematics', short: 'Eng Math', icon: '∫', color: '#8b5cf6' },
];

export const LEVELS = [
  { name: 'Beginner', minXP: 0, icon: '🌱', color: '#94a3b8' },
  { name: 'Apprentice', minXP: 100, icon: '⚔️', color: '#10b981' },
  { name: 'Scholar', minXP: 300, icon: '📚', color: '#06b6d4' },
  { name: 'Warrior', minXP: 700, icon: '🛡️', color: '#a855f7' },
  { name: 'Expert', minXP: 1500, icon: '🔥', color: '#f97316' },
  { name: 'Master', minXP: 3000, icon: '💎', color: '#fbbf24' },
  { name: 'Legend', minXP: 6000, icon: '👑', color: '#00f5ff' },
];

export const ACHIEVEMENTS = [
  {
    id: 'first_session',
    name: 'First Steps',
    desc: 'Complete your first study session',
    icon: '🚀',
    xpBonus: 20,
  },
  {
    id: 'ten_hours',
    name: 'Dedicated Scholar',
    desc: 'Study for 10 total hours',
    icon: '📖',
    xpBonus: 50,
  },
  {
    id: 'hundred_pyqs',
    name: 'PYQ Hunter',
    desc: 'Solve 100 previous year questions',
    icon: '🎯',
    xpBonus: 100,
  },
  {
    id: 'seven_day_streak',
    name: 'Iron Will',
    desc: 'Maintain a 7-day study streak',
    icon: '🔥',
    xpBonus: 150,
  },
  {
    id: 'all_subjects',
    name: 'Polymath',
    desc: 'Start studying all 10 subjects',
    icon: '🌟',
    xpBonus: 75,
  },
  {
    id: 'night_owl',
    name: 'Night Owl',
    desc: 'Complete a session after midnight',
    icon: '🦉',
    xpBonus: 30,
  },
  {
    id: 'marathon',
    name: 'Marathon Runner',
    desc: 'Study for 4+ hours in a single day',
    icon: '🏃',
    xpBonus: 60,
  },
  {
    id: 'century',
    name: 'Centurion',
    desc: 'Reach 100 total study hours',
    icon: '💯',
    xpBonus: 200,
  },
  {
    id: 'subject_master',
    name: 'Subject Master',
    desc: 'Mark any subject as Done',
    icon: '✅',
    xpBonus: 80,
  },
  {
    id: 'legend_rank',
    name: 'The Legend',
    desc: 'Reach Legend rank',
    icon: '👑',
    xpBonus: 500,
  },
];

export const MOTIVATIONAL_QUOTES = [
  "Every expert was once a beginner. Keep going! 🚀",
  "GATE 2026 is yours. One session at a time. 💪",
  "The pain of studying is temporary. The pride of achievement is forever. 🏆",
  "Your future self is watching you right now. Make them proud. ⚡",
  "CSE legends aren't born, they're built — one concept at a time. 🧠",
  "While others sleep, you compile. That's the difference. 💻",
  "Complexity O(effort) = O(success). 📊",
  "Your rank tomorrow depends on your focus today. 🎯",
  "Stack overflow? Never. Stack your knowledge! 🗼",
  "Be the algorithm: efficient, consistent, unstoppable. ⚙️",
];

export const getLevel = (xp) => {
  let currentLevel = LEVELS[0];
  let nextLevel = LEVELS[1];
  
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (xp >= LEVELS[i].minXP) {
      currentLevel = LEVELS[i];
      nextLevel = LEVELS[i + 1] || null;
      break;
    }
  }
  
  const progress = nextLevel
    ? ((xp - currentLevel.minXP) / (nextLevel.minXP - currentLevel.minXP)) * 100
    : 100;
  
  return { currentLevel, nextLevel, progress: Math.min(progress, 100) };
};

export const calculateXP = (sessions, subjectsProgress) => {
  let xp = 0;
  
  // 10 XP per hour studied
  sessions.forEach(s => {
    xp += Math.floor((s.duration / 3600) * 10);
  });
  
  // Bonus XP for PYQs (5 XP per 10 PYQs)
  if (subjectsProgress) {
    const totalPYQs = subjectsProgress.reduce((sum, s) => sum + (s.pyqs || 0), 0);
    xp += Math.floor(totalPYQs / 10) * 5;
  }
  
  return xp;
};

export const formatDuration = (seconds) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
};

export const formatHours = (seconds) => {
  return (seconds / 3600).toFixed(1);
};
