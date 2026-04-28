import { useState } from 'react';
import { SUBJECTS } from '../../lib/constants';

const STATUS_OPTIONS = [
  { value: 'not_started', label: 'Not Started', color: '#475569' },
  { value: 'in_progress', label: 'In Progress', color: '#00f5ff' },
  { value: 'done', label: 'Done', color: '#10b981' },
];

export default function SubjectTracker({ subjectsProgress, onUpdate }) {
  const [editing, setEditing] = useState(null);
  const [editValues, setEditValues] = useState({});

  const getProgress = (subjectId) => {
    return subjectsProgress.find(s => s.subject_name === subjectId) || {
      subject_name: subjectId,
      hours: 0,
      pyqs: 0,
      confidence: 0,
      status: 'not_started',
    };
  };

  const startEdit = (subjectId) => {
    const prog = getProgress(subjectId);
    setEditing(subjectId);
    setEditValues({
      pyqs: prog.pyqs || 0,
      confidence: prog.confidence || 0,
      status: prog.status || 'not_started',
    });
  };

  const saveEdit = async () => {
    await onUpdate(editing, editValues);
    setEditing(null);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-sm tracking-widest text-accent-cyan">SUBJECT TRACKER</h2>
        <span className="text-text-muted text-xs font-mono">
          {subjectsProgress.filter(s => s.status === 'done').length}/{SUBJECTS.length} done
        </span>
      </div>

      <div className="grid gap-3">
        {SUBJECTS.map(subject => {
          const prog = getProgress(subject.id);
          const status = STATUS_OPTIONS.find(s => s.value === prog.status) || STATUS_OPTIONS[0];
          const isEditing = editing === subject.id;

          return (
            <div
              key={subject.id}
              className="hud-panel rounded-xl border border-border overflow-hidden"
              style={prog.status !== 'not_started' ? {
                borderColor: `${subject.color}30`,
              } : {}}
            >
              {/* Header */}
              <div className="flex items-center gap-3 px-4 py-3">
                <div 
                  className="w-9 h-9 rounded-lg flex items-center justify-center text-lg flex-shrink-0"
                  style={{ backgroundColor: `${subject.color}15` }}
                >
                  {subject.icon}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-body font-bold text-text-primary text-sm">{subject.name}</p>
                    <span 
                      className="text-xs px-2 py-0.5 rounded-full font-display tracking-wider"
                      style={{ 
                        color: status.color,
                        backgroundColor: `${status.color}15`,
                        border: `1px solid ${status.color}30`,
                      }}
                    >
                      {status.label}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-4 mt-1">
                    <span className="text-xs text-text-muted">
                      ⏱ {prog.hours?.toFixed(1) || '0.0'}h
                    </span>
                    <span className="text-xs text-text-muted">
                      📝 {prog.pyqs || 0} PYQs
                    </span>
                    <span className="text-xs text-text-muted">
                      💪 {prog.confidence || 0}%
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => isEditing ? setEditing(null) : startEdit(subject.id)}
                  className="text-text-muted hover:text-accent-cyan transition-colors text-xs font-display tracking-wider px-2 py-1"
                >
                  {isEditing ? 'CANCEL' : 'EDIT'}
                </button>
              </div>

              {/* Confidence bar */}
              {!isEditing && prog.confidence > 0 && (
                <div className="px-4 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-void rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{
                          width: `${prog.confidence}%`,
                          background: `linear-gradient(90deg, ${subject.color}60, ${subject.color})`,
                        }}
                      />
                    </div>
                    <span className="text-xs font-mono" style={{ color: subject.color }}>
                      {prog.confidence}%
                    </span>
                  </div>
                </div>
              )}

              {/* Edit panel */}
              {isEditing && (
                <div className="px-4 pb-4 border-t border-border mt-0 pt-4 bg-void/30">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Status */}
                    <div>
                      <label className="block text-xs font-display text-text-muted tracking-wider mb-2">STATUS</label>
                      <div className="flex flex-col gap-1">
                        {STATUS_OPTIONS.map(opt => (
                          <button
                            key={opt.value}
                            onClick={() => setEditValues(v => ({ ...v, status: opt.value }))}
                            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs transition-all"
                            style={editValues.status === opt.value ? {
                              backgroundColor: `${opt.color}15`,
                              color: opt.color,
                              border: `1px solid ${opt.color}40`,
                            } : {
                              color: '#475569',
                              border: '1px solid #1e1e30',
                            }}
                          >
                            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: opt.color }} />
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* PYQs */}
                    <div>
                      <label className="block text-xs font-display text-text-muted tracking-wider mb-2">PYQs SOLVED</label>
                      <input
                        type="number"
                        min="0"
                        value={editValues.pyqs}
                        onChange={e => setEditValues(v => ({ ...v, pyqs: parseInt(e.target.value) || 0 }))}
                        className="w-full bg-void border border-border rounded-lg px-3 py-2 text-text-primary font-mono text-sm focus:outline-none focus:border-accent-cyan/50"
                      />
                    </div>

                    {/* Confidence */}
                    <div>
                      <label className="block text-xs font-display text-text-muted tracking-wider mb-2">
                        CONFIDENCE: {editValues.confidence}%
                      </label>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={editValues.confidence}
                        onChange={e => setEditValues(v => ({ ...v, confidence: parseInt(e.target.value) }))}
                        className="w-full accent-cyan-400"
                        style={{ accentColor: subject.color }}
                      />
                      <div className="flex justify-between text-xs text-text-muted mt-1">
                        <span>0%</span>
                        <span>100%</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={saveEdit}
                    className="mt-4 btn-neon px-6 py-2 rounded-lg border text-sm font-display tracking-widest transition-all"
                    style={{
                      borderColor: `${subject.color}40`,
                      color: subject.color,
                    }}
                  >
                    SAVE PROGRESS
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
