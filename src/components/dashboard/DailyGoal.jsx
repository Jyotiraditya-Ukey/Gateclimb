import { useState } from 'react';

export default function DailyGoal({ todaySeconds, goalHours = 5, onGoalChange }) {
  const [editing, setEditing] = useState(false);
  const [newGoal, setNewGoal] = useState(goalHours);
  
  const todayHours = todaySeconds / 3600;
  const progress = Math.min((todayHours / goalHours) * 100, 100);
  const remaining = Math.max(goalHours - todayHours, 0);
  const exceeded = todayHours > goalHours;

  const segments = 20;
  const filledSegments = Math.round((progress / 100) * segments);

  return (
    <div className="hud-panel rounded-2xl p-5 border border-border relative overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-accent-green/50 to-transparent" />
      
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display text-sm tracking-widest text-accent-green">DAILY GOAL</h3>
        <button 
          onClick={() => setEditing(!editing)}
          className="text-text-muted hover:text-accent-green text-xs font-display tracking-wider transition-colors"
        >
          {editing ? 'CLOSE' : 'SET GOAL'}
        </button>
      </div>

      {editing && (
        <div className="mb-4 flex gap-2 animate-slide-in">
          <input
            type="number"
            min="0.5"
            max="16"
            step="0.5"
            value={newGoal}
            onChange={e => setNewGoal(parseFloat(e.target.value))}
            className="flex-1 bg-void border border-border rounded-lg px-3 py-2 text-text-primary font-mono text-sm focus:outline-none focus:border-accent-green/50"
          />
          <span className="flex items-center text-text-muted text-sm">hours</span>
          <button
            onClick={() => { onGoalChange(newGoal); setEditing(false); }}
            className="px-4 py-2 rounded-lg border border-accent-green/40 text-accent-green text-xs font-display tracking-wider hover:bg-accent-green/10 transition-all"
          >
            SAVE
          </button>
        </div>
      )}

      {/* Segmented progress bar */}
      <div className="flex gap-1 mb-3">
        {[...Array(segments)].map((_, i) => (
          <div
            key={i}
            className="flex-1 h-4 rounded-sm transition-all duration-300"
            style={{
              backgroundColor: i < filledSegments 
                ? exceeded ? '#fbbf24' : '#10b981'
                : '#1e1e30',
              boxShadow: i < filledSegments
                ? `0 0 8px ${exceeded ? '#fbbf2440' : '#10b98140'}`
                : 'none',
            }}
          />
        ))}
      </div>

      <div className="flex items-center justify-between">
        <div>
          <span className="font-display text-2xl font-black" 
            style={{ color: exceeded ? '#fbbf24' : '#10b981' }}>
            {todayHours.toFixed(1)}h
          </span>
          <span className="text-text-muted text-sm ml-2">/ {goalHours}h goal</span>
        </div>
        <div className="text-right">
          {exceeded ? (
            <p className="text-accent-gold text-sm font-body">🏆 Goal crushed!</p>
          ) : (
            <p className="text-text-muted text-sm">{remaining.toFixed(1)}h remaining</p>
          )}
          <p className="text-xs font-mono" style={{ color: exceeded ? '#fbbf24' : '#10b981' }}>
            {Math.round(progress)}%
          </p>
        </div>
      </div>
    </div>
  );
}
