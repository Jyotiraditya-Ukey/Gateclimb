import { getLevel, LEVELS } from '../../lib/constants';

export default function XPBar({ xp }) {
  const { currentLevel, nextLevel, progress } = getLevel(xp);

  return (
    <div className="hud-panel rounded-2xl p-5 border border-border relative overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-accent-gold/50 to-transparent" />
      
      {/* Level header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div 
            className="w-10 h-10 rounded-full flex items-center justify-center text-lg border-2"
            style={{ 
              borderColor: currentLevel.color,
              backgroundColor: `${currentLevel.color}15`,
              boxShadow: `0 0 15px ${currentLevel.color}30`,
            }}
          >
            {currentLevel.icon}
          </div>
          <div>
            <p className="font-display text-xs tracking-widest" style={{ color: currentLevel.color }}>
              {currentLevel.name.toUpperCase()}
            </p>
            <p className="text-text-muted text-xs font-body">{xp.toLocaleString()} XP</p>
          </div>
        </div>
        
        {nextLevel && (
          <div className="text-right">
            <p className="text-text-muted text-xs font-body">Next: {nextLevel.name}</p>
            <p className="text-xs font-mono" style={{ color: nextLevel.color }}>
              {nextLevel.minXP - xp} XP needed
            </p>
          </div>
        )}
        
        {!nextLevel && (
          <div className="text-accent-gold font-display text-xs tracking-widest glow-gold">
            MAX RANK ✦
          </div>
        )}
      </div>

      {/* XP Bar */}
      <div className="relative">
        <div className="h-3 bg-void rounded-full border border-border overflow-hidden">
          <div
            className="h-full rounded-full xp-bar-fill"
            style={{
              width: `${progress}%`,
              background: `linear-gradient(90deg, ${currentLevel.color}80, ${currentLevel.color})`,
              boxShadow: `0 0 10px ${currentLevel.color}60`,
            }}
          />
        </div>
        <div 
          className="absolute top-1/2 -translate-y-1/2 text-xs font-mono text-white/60"
          style={{ left: `${Math.min(progress, 90)}%`, transform: 'translateX(-50%) translateY(-50%)' }}
        >
        </div>
      </div>
      
      <div className="mt-2 flex justify-between text-xs text-text-muted font-mono">
        <span>{currentLevel.minXP}</span>
        <span className="text-center" style={{ color: currentLevel.color }}>
          {Math.round(progress)}%
        </span>
        <span>{nextLevel ? nextLevel.minXP : '∞'}</span>
      </div>

      {/* Level milestones */}
      <div className="mt-4 flex justify-between">
        {LEVELS.map((level, i) => (
          <div key={level.name} className="flex flex-col items-center gap-1">
            <div 
              className="w-5 h-5 rounded-full flex items-center justify-center text-xs border"
              style={{
                borderColor: xp >= level.minXP ? level.color : '#1e1e30',
                backgroundColor: xp >= level.minXP ? `${level.color}20` : 'transparent',
                opacity: xp >= level.minXP ? 1 : 0.3,
              }}
            >
              {level.icon}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
