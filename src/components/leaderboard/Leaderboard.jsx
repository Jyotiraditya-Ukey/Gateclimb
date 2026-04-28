import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import { getLevel } from '../../lib/constants';

export default function Leaderboard() {
  const { user } = useAuth();
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('xp');

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    setLoading(true);
    try {
      // Get all profiles
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, username, avatar_seed')
        .limit(100);

      if (!profiles) { setLoading(false); return; }

      // Get session totals per user
      const { data: sessionData } = await supabase
        .from('sessions')
        .select('user_id, duration');

      // Get PYQ totals per user
      const { data: pyqData } = await supabase
        .from('subjects_progress')
        .select('user_id, pyqs, hours');

      // Aggregate
      const userStats = profiles.map(profile => {
        const userSessions = (sessionData || []).filter(s => s.user_id === profile.id);
        const userSubjects = (pyqData || []).filter(s => s.user_id === profile.id);
        
        const totalSeconds = userSessions.reduce((sum, s) => sum + s.duration, 0);
        const totalPYQs = userSubjects.reduce((sum, s) => sum + (s.pyqs || 0), 0);
        
        // XP calculation
        const xp = Math.floor((totalSeconds / 3600) * 10) + Math.floor(totalPYQs / 10) * 5;
        
        return {
          ...profile,
          totalSeconds,
          totalPYQs,
          xp,
          totalHours: totalSeconds / 3600,
        };
      });

      setLeaders(userStats);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  const sorted = [...leaders].sort((a, b) => {
    if (sortBy === 'xp') return b.xp - a.xp;
    return b.totalSeconds - a.totalSeconds;
  }).slice(0, 50);

  const getRankIcon = (i) => {
    if (i === 0) return '🥇';
    if (i === 1) return '🥈';
    if (i === 2) return '🥉';
    return `#${i + 1}`;
  };

  const getAvatarColor = (seed) => {
    const colors = ['#00f5ff', '#a855f7', '#10b981', '#f97316', '#fbbf24', '#ec4899'];
    return colors[(seed || 0) % colors.length];
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="w-8 h-8 border-2 border-accent-cyan/30 border-t-accent-cyan rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-sm tracking-widest text-accent-cyan">GLOBAL LEADERBOARD</h2>
        <div className="flex gap-1">
          {['xp', 'hours'].map(s => (
            <button
              key={s}
              onClick={() => setSortBy(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-display tracking-wider transition-all ${
                sortBy === s
                  ? 'bg-accent-cyan/10 border border-accent-cyan/30 text-accent-cyan'
                  : 'border border-border text-text-muted hover:text-text-secondary'
              }`}
            >
              {s === 'xp' ? '⚡ XP' : '⏱ HOURS'}
            </button>
          ))}
        </div>
      </div>

      {sorted.length === 0 ? (
        <div className="hud-panel rounded-2xl p-10 border border-border text-center">
          <p className="text-text-muted">No users yet. Be the first!</p>
        </div>
      ) : (
        <div className="hud-panel rounded-2xl border border-border overflow-hidden">
          {/* Top 3 podium */}
          {sorted.length >= 3 && (
            <div className="grid grid-cols-3 gap-2 p-4 bg-void/50 border-b border-border">
              {[sorted[1], sorted[0], sorted[2]].map((leader, podiumIdx) => {
                const rank = podiumIdx === 1 ? 0 : podiumIdx === 0 ? 1 : 2;
              //  const level = getLevel(leader.xp);
                const isCurrentUser = leader.id === user?.id;
                const heights = ['h-20', 'h-28', 'h-16'];
                const podiumColors = ['#94a3b8', '#fbbf24', '#f97316'];
                
                return (
                  <div key={leader.id} className="flex flex-col items-center gap-2">
                    <div className={`flex flex-col items-center gap-1 ${isCurrentUser ? 'scale-105' : ''}`}>
                      <div 
                        className="w-10 h-10 rounded-full flex items-center justify-center text-base font-bold border-2"
                        style={{ 
                          backgroundColor: `${getAvatarColor(leader.avatar_seed)}20`,
                          borderColor: isCurrentUser ? '#00f5ff' : getAvatarColor(leader.avatar_seed),
                          color: getAvatarColor(leader.avatar_seed),
                        }}
                      >
                        {leader.username?.[0]?.toUpperCase() || '?'}
                      </div>
                      <p className="text-xs font-body font-bold text-text-primary truncate max-w-[70px] text-center">
                        {isCurrentUser ? 'You' : leader.username}
                      </p>
                      <p className="text-xs font-mono" style={{ color: podiumColors[rank] }}>
                        {sortBy === 'xp' ? `${leader.xp} XP` : `${leader.totalHours.toFixed(1)}h`}
                      </p>
                    </div>
                    <div 
                      className={`w-full ${heights[rank]} rounded-t-md flex items-center justify-center`}
                      style={{ backgroundColor: `${podiumColors[rank]}20`, border: `1px solid ${podiumColors[rank]}30` }}
                    >
                      <span className="text-xl">{getRankIcon(rank)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Full list */}
          <div className="divide-y divide-border">
            {sorted.map((leader, i) => {
              const level = getLevel(leader.xp);
              const isCurrentUser = leader.id === user?.id;
              
              return (
                <div
                  key={leader.id}
                  className={`flex items-center gap-3 px-4 py-3 transition-colors ${
                    isCurrentUser ? 'bg-accent-cyan/5' : 'hover:bg-void/50'
                  }`}
                >
                  {/* Rank */}
                  <div className="w-8 text-center font-display text-sm flex-shrink-0">
                    {i < 3 ? (
                      <span>{getRankIcon(i)}</span>
                    ) : (
                      <span className="text-text-muted text-xs">#{i + 1}</span>
                    )}
                  </div>

                  {/* Avatar */}
                  <div 
                    className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                    style={{ 
                      backgroundColor: `${getAvatarColor(leader.avatar_seed)}15`,
                      color: getAvatarColor(leader.avatar_seed),
                      border: isCurrentUser ? '1px solid #00f5ff50' : '1px solid #1e1e30',
                    }}
                  >
                    {leader.username?.[0]?.toUpperCase() || '?'}
                  </div>

                  {/* Name + level */}
                  <div className="flex-1 min-w-0">
                    <p className={`font-body font-semibold text-sm truncate ${isCurrentUser ? 'text-accent-cyan' : 'text-text-primary'}`}>
                      {isCurrentUser ? `${leader.username} (You)` : leader.username}
                    </p>
                    <p className="text-xs" style={{ color: level.currentLevel.color }}>
                      {level.currentLevel.icon} {level.currentLevel.name}
                    </p>
                  </div>

                  {/* Stats */}
                  <div className="text-right flex-shrink-0">
                    <p className="font-mono text-sm text-accent-cyan">
                      {sortBy === 'xp' ? `${leader.xp.toLocaleString()} XP` : `${leader.totalHours.toFixed(1)}h`}
                    </p>
                    <p className="text-text-muted text-xs">
                      {sortBy === 'xp' ? `${leader.totalHours.toFixed(1)}h studied` : `${leader.xp.toLocaleString()} XP`}
                    </p>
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
