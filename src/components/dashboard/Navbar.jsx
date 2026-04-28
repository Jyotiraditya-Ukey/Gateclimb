import { useAuth } from '../../hooks/useAuth';
import { getLevel } from '../../lib/constants';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'DASHBOARD', icon: '⚡' },
  { id: 'subjects', label: 'SUBJECTS', icon: '📚' },
  { id: 'achievements', label: 'ACHIEVEMENTS', icon: '🏆' },
  { id: 'leaderboard', label: 'LEADERBOARD', icon: '🏅' },
];

export default function Navbar({ activeTab, onTabChange, xp, username, unlockedCount }) {
  const { signOut } = useAuth();
  const { currentLevel } = getLevel(xp);

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-56 min-h-screen bg-surface border-r border-border fixed left-0 top-0 bottom-0 z-40">
        {/* Logo */}
        <div className="px-6 py-6 border-b border-border">
          <div className="flex items-center gap-2">
            <span className="text-xl">⚡</span>
            <span className="font-display text-accent-cyan text-sm tracking-widest glow-cyan">GATE.CS</span>
          </div>
          <p className="text-text-muted text-xs mt-1 font-body">TRACKER v1.0</p>
        </div>

        {/* User card */}
        <div className="px-4 py-4 border-b border-border">
          <div className="flex items-center gap-3">
            <div 
              className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm border"
              style={{ 
                backgroundColor: `${currentLevel.color}15`,
                borderColor: `${currentLevel.color}40`,
                color: currentLevel.color,
              }}
            >
              {username?.[0]?.toUpperCase() || '?'}
            </div>
            <div className="min-w-0">
              <p className="text-text-primary text-sm font-body font-semibold truncate">{username || 'User'}</p>
              <p className="text-xs" style={{ color: currentLevel.color }}>
                {currentLevel.icon} {currentLevel.name}
              </p>
            </div>
          </div>
          <div className="mt-3 text-xs text-text-muted font-mono">
            <span className="text-accent-cyan">{xp.toLocaleString()}</span> XP · 
            <span className="ml-1 text-accent-gold">{unlockedCount}</span> achievements
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV_ITEMS.map(item => (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-all duration-200 font-display text-xs tracking-widest ${
                activeTab === item.id
                  ? 'bg-accent-cyan/10 text-accent-cyan border border-accent-cyan/20'
                  : 'text-text-muted hover:text-text-secondary hover:bg-void'
              }`}
            >
              <span className="text-base">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        {/* Sign out */}
        <div className="px-3 pb-6">
          <button
            onClick={signOut}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-text-muted hover:text-accent-red hover:bg-accent-red/5 transition-all font-display text-xs tracking-widest"
          >
            <span>🚪</span>
            SIGN OUT
          </button>
        </div>
      </aside>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface border-t border-border">
        <div className="flex">
          {NAV_ITEMS.map(item => (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`flex-1 flex flex-col items-center gap-1 py-3 transition-all ${
                activeTab === item.id ? 'text-accent-cyan' : 'text-text-muted'
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              <span className="text-xs font-display tracking-wider">{item.label.split(' ')[0]}</span>
            </button>
          ))}
        </div>
      </nav>
    </>
  );
}
