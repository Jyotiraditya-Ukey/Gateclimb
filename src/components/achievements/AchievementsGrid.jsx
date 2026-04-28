import { ACHIEVEMENTS } from '../../lib/constants';

export default function AchievementsGrid({ achievements, newAchievement, onDismiss }) {
  const unlockedIds = achievements.map(a => a.achievement_id);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-sm tracking-widest text-accent-cyan">ACHIEVEMENTS</h2>
        <span className="text-text-muted text-xs font-mono">
          {unlockedIds.length}/{ACHIEVEMENTS.length} unlocked
        </span>
      </div>

      {/* Achievement popup */}
      {newAchievement && (
        <div className="achievement-popup fixed bottom-6 right-6 z-50 max-w-xs">
          <div className="hud-panel rounded-2xl border-2 border-accent-gold p-5 shadow-[0_0_40px_rgba(251,191,36,0.3)]">
            <div className="flex items-start gap-4">
              <div className="text-4xl animate-bounce">{newAchievement.icon}</div>
              <div className="flex-1">
                <p className="font-display text-xs tracking-widest text-accent-gold mb-1">
                  🏆 ACHIEVEMENT UNLOCKED!
                </p>
                <p className="font-body font-bold text-text-primary">{newAchievement.name}</p>
                <p className="text-text-muted text-xs mt-1">{newAchievement.desc}</p>
                <p className="text-accent-gold text-xs mt-2 font-mono">+{newAchievement.xpBonus} XP BONUS</p>
              </div>
            </div>
            <button
              onClick={onDismiss}
              className="absolute top-3 right-3 text-text-muted hover:text-text-secondary text-xs"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {ACHIEVEMENTS.map(ach => {
          const unlocked = unlockedIds.includes(ach.id);
        //  const unlockedData = achievements.find(a => a.achievement_id === ach.id);
          
          return (
            <div
              key={ach.id}
              className={`hud-panel rounded-xl border p-4 flex items-center gap-4 transition-all duration-300 ${
                unlocked 
                  ? 'border-accent-gold/30 bg-accent-gold/5' 
                  : 'border-border opacity-50 grayscale'
              }`}
            >
              <div 
                className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0 ${
                  unlocked ? 'bg-accent-gold/10' : 'bg-void'
                }`}
                style={unlocked ? { boxShadow: '0 0 15px rgba(251,191,36,0.2)' } : {}}
              >
                {unlocked ? ach.icon : '🔒'}
              </div>
              
              <div className="flex-1 min-w-0">
                <p className={`font-body font-bold text-sm ${unlocked ? 'text-text-primary' : 'text-text-muted'}`}>
                  {ach.name}
                </p>
                <p className="text-text-muted text-xs mt-0.5 leading-relaxed">{ach.desc}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs font-mono text-accent-gold">+{ach.xpBonus} XP</span>
                  {unlocked && (
                    <span className="text-xs text-accent-green">✓ Earned</span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
