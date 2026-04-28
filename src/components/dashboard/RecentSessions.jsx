import { SUBJECTS, formatDuration } from '../../lib/constants';
import { format, isToday, isYesterday } from 'date-fns';

export default function RecentSessions({ sessions }) {
  const recent = sessions.slice(0, 10);

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    if (isToday(d)) return 'Today';
    if (isYesterday(d)) return 'Yesterday';
    return format(d, 'MMM d');
  };

  if (!recent.length) {
    return (
      <div className="hud-panel rounded-2xl p-6 border border-border text-center">
        <div className="text-4xl mb-3">📭</div>
        <p className="text-text-muted font-body text-sm">No sessions yet. Start studying!</p>
      </div>
    );
  }

  return (
    <div className="hud-panel rounded-2xl border border-border overflow-hidden">
      <div className="px-5 py-4 border-b border-border flex items-center justify-between">
        <h3 className="font-display text-sm tracking-widest text-accent-cyan">RECENT SESSIONS</h3>
        <span className="text-text-muted text-xs font-mono">{sessions.length} total</span>
      </div>
      
      <div className="divide-y divide-border">
        {recent.map((session, i) => {
          const subInfo = SUBJECTS.find(s => s.id === session.subject);
          const xpEarned = Math.floor((session.duration / 3600) * 10);
          
          return (
            <div
              key={session.id}
              className="flex items-center gap-3 px-5 py-3 hover:bg-void/50 transition-colors"
              style={{ animationDelay: `${i * 0.05}s` }}
            >
              {/* Subject icon */}
              <div 
                className="w-8 h-8 rounded-lg flex items-center justify-center text-sm flex-shrink-0"
                style={{ backgroundColor: `${subInfo?.color || '#00f5ff'}15` }}
              >
                {subInfo?.icon || '📚'}
              </div>
              
              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="font-body font-semibold text-sm text-text-primary truncate">
                  {subInfo?.name || session.subject}
                </p>
                <p className="text-text-muted text-xs">
                  {formatDate(session.created_at)} · {format(new Date(session.created_at), 'HH:mm')}
                </p>
              </div>
              
              {/* Duration + XP */}
              <div className="text-right flex-shrink-0">
                <p className="font-mono text-sm" style={{ color: subInfo?.color || '#00f5ff' }}>
                  {formatDuration(session.duration)}
                </p>
                <p className="text-text-muted text-xs">+{xpEarned} XP</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
