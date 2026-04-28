import { formatHours } from '../../lib/constants';

export default function StatsCards({ stats, profile }) {
  const cards = [
    {
      label: 'TODAY',
      value: `${formatHours(stats.todaySeconds)}h`,
      sub: 'hours studied',
      icon: '☀️',
      color: '#fbbf24',
      glow: 'rgba(251,191,36,0.2)',
    },
    {
      label: 'STREAK',
      value: `${stats.streak}`,
      sub: stats.streak === 1 ? 'day' : 'days',
      icon: '🔥',
      color: '#f97316',
      glow: 'rgba(249,115,22,0.2)',
    },
    {
      label: 'TOTAL XP',
      value: stats.xp.toLocaleString(),
      sub: 'experience points',
      icon: '⚡',
      color: '#00f5ff',
      glow: 'rgba(0,245,255,0.2)',
    },
    {
      label: 'THIS WEEK',
      value: `${formatHours(stats.weekSeconds)}h`,
      sub: 'hours this week',
      icon: '📅',
      color: '#a855f7',
      glow: 'rgba(168,85,247,0.2)',
    },
    {
      label: 'TOTAL TIME',
      value: `${formatHours(stats.totalSeconds)}h`,
      sub: 'all-time hours',
      icon: '⏱️',
      color: '#10b981',
      glow: 'rgba(16,185,129,0.2)',
    },
    {
      label: 'PYQs SOLVED',
      value: stats.totalPYQs,
      sub: 'questions done',
      icon: '🎯',
      color: '#ec4899',
      glow: 'rgba(236,72,153,0.2)',
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
      {cards.map((card, i) => (
        <div
          key={card.label}
          className="stat-card hud-panel rounded-xl p-4 border border-border relative overflow-hidden cursor-default"
          style={{ animationDelay: `${i * 0.05}s` }}
        >
          {/* Subtle bg glow */}
          <div 
            className="absolute inset-0 opacity-5 rounded-xl"
            style={{ background: `radial-gradient(circle at 0% 0%, ${card.color}, transparent 70%)` }}
          />
          
          <div className="relative">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-display tracking-widest" style={{ color: `${card.color}80` }}>
                {card.label}
              </span>
              <span className="text-base">{card.icon}</span>
            </div>
            <div 
              className="font-display font-black text-2xl count-value"
              style={{ 
                color: card.color,
                textShadow: `0 0 15px ${card.glow}`,
              }}
            >
              {card.value}
            </div>
            <p className="text-text-muted text-xs font-body mt-1">{card.sub}</p>
          </div>

          {/* Bottom accent */}
          <div 
            className="absolute bottom-0 left-0 right-0 h-px opacity-30"
            style={{ background: `linear-gradient(90deg, transparent, ${card.color}, transparent)` }}
          />
        </div>
      ))}
    </div>
  );
}
