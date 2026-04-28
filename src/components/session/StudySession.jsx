import { useState, useEffect, useRef } from 'react';
import { SUBJECTS, formatDuration, MOTIVATIONAL_QUOTES } from '../../lib/constants';

export default function StudySession({ onSessionComplete }) {
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [selectedSubject, setSelectedSubject] = useState(SUBJECTS[0].id);
  const [focusMode, setFocusMode] = useState(false);
  const [quote, setQuote] = useState('');
  const [saving, setSaving] = useState(false);
  const [sessionComplete, setSessionComplete] = useState(null);
  const intervalRef = useRef(null);
  const audioCtxRef = useRef(null);

  useEffect(() => {
    setQuote(MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)]);
  }, []);

  useEffect(() => {
    if (isRunning && !isPaused) {
      intervalRef.current = setInterval(() => {
        setSeconds(s => s + 1);
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [isRunning, isPaused]);

  const playCompletionSound = () => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      audioCtxRef.current = ctx;

      const playNote = (freq, start, duration) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.value = freq;
        osc.type = 'sine';
        gain.gain.setValueAtTime(0.3, ctx.currentTime + start);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + duration);
        osc.start(ctx.currentTime + start);
        osc.stop(ctx.currentTime + start + duration);
      };

      playNote(523, 0, 0.3);
      playNote(659, 0.15, 0.3);
      playNote(784, 0.3, 0.3);
      playNote(1047, 0.5, 0.6);
    } catch (e) {}
  };

  const startSession = () => {
    setIsRunning(true);
    setIsPaused(false);
    setSeconds(0);
    setSessionComplete(null);
    setQuote(MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)]);
  };

  const stopSession = async () => {
    if (seconds < 10) return;
    clearInterval(intervalRef.current);
    setIsRunning(false);
    setFocusMode(false);
    setSaving(true);
    
    playCompletionSound();
    
    try {
     // const result = await onSessionComplete(selectedSubject, seconds);
      setSessionComplete({ duration: seconds, subject: selectedSubject });
      setSeconds(0);
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const subjectInfo = SUBJECTS.find(s => s.id === selectedSubject);

  const hours = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  const pad = n => String(n).padStart(2, '0');

  if (focusMode && isRunning) {
    return (
      <div className="focus-mode fixed inset-0 z-50 flex flex-col items-center justify-center">
        <div className="scanline" />
        
        {/* Subject badge */}
        <div className="mb-8 flex items-center gap-3 animate-fade-in">
          <span className="text-3xl">{subjectInfo?.icon}</span>
          <div>
            <p className="text-text-muted text-xs font-display tracking-widest">STUDYING</p>
            <p className="text-text-primary font-display text-xl" style={{ color: subjectInfo?.color }}>
              {subjectInfo?.name}
            </p>
          </div>
        </div>

        {/* Giant timer */}
        <div className="text-center mb-10">
          <div 
            className="timer-display font-display font-black text-8xl md:text-9xl glow-cyan text-accent-cyan"
            style={{ textShadow: `0 0 30px ${subjectInfo?.color}, 0 0 60px ${subjectInfo?.color}40` }}
          >
            {pad(hours)}:{pad(mins)}:{pad(secs)}
          </div>
          <div className="mt-4 flex justify-center gap-2">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="w-2 h-2 rounded-full animate-pulse"
                style={{ backgroundColor: subjectInfo?.color, animationDelay: `${i * 0.3}s` }} />
            ))}
          </div>
        </div>

        {/* Quote */}
        <p className="text-text-muted text-center max-w-sm text-base font-body px-8 italic mb-12">
          "{quote}"
        </p>

        {/* Controls */}
        <div className="flex gap-4">
          <button
            onClick={() => setIsPaused(p => !p)}
            className="btn-neon px-8 py-3 rounded-lg border border-accent-purple/40 text-accent-purple font-display text-sm tracking-widest hover:bg-accent-purple/10 transition-all"
          >
            {isPaused ? '▶ RESUME' : '⏸ PAUSE'}
          </button>
          <button
            onClick={stopSession}
            className="btn-neon px-8 py-3 rounded-lg border border-accent-red/40 text-accent-red font-display text-sm tracking-widest hover:bg-accent-red/10 transition-all"
          >
            ⏹ STOP
          </button>
          <button
            onClick={() => setFocusMode(false)}
            className="px-4 py-3 text-text-muted hover:text-text-secondary font-display text-xs tracking-widest transition-colors"
          >
            EXIT FOCUS
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="hud-panel rounded-2xl p-6 border border-border relative overflow-hidden">
      {/* Top accent */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-accent-cyan/50 to-transparent" />
      
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-display text-sm tracking-widest text-accent-cyan">STUDY SESSION</h2>
        {isRunning && (
          <div className="flex items-center gap-2">
            <div className="pulse-dot" />
            <span className="text-accent-green text-xs font-display tracking-wider">
              {isPaused ? 'PAUSED' : 'ACTIVE'}
            </span>
          </div>
        )}
      </div>

      {/* Session complete flash */}
      {sessionComplete && (
        <div className="mb-6 bg-accent-green/10 border border-accent-green/30 rounded-xl p-4 animate-bounce-in">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🎯</span>
            <div>
              <p className="text-accent-green font-display text-sm tracking-wider">SESSION LOGGED!</p>
              <p className="text-text-secondary text-sm">
                {SUBJECTS.find(s => s.id === sessionComplete.subject)?.name} — {formatDuration(sessionComplete.duration)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Subject selector */}
      {!isRunning && (
        <div className="mb-6">
          <label className="block text-xs font-display text-text-muted tracking-widest mb-3">
            SELECT SUBJECT
          </label>
          <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
            {SUBJECTS.map(sub => (
              <button
                key={sub.id}
                onClick={() => setSelectedSubject(sub.id)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-left transition-all duration-200 ${
                  selectedSubject === sub.id
                    ? 'border-opacity-60 bg-opacity-10'
                    : 'border-border bg-void hover:border-opacity-40'
                }`}
                style={selectedSubject === sub.id ? {
                  borderColor: sub.color,
                  backgroundColor: `${sub.color}15`,
                  boxShadow: `0 0 10px ${sub.color}20`,
                } : {}}
              >
                <span className="text-base">{sub.icon}</span>
                <span className="text-xs font-body font-semibold" 
                  style={{ color: selectedSubject === sub.id ? sub.color : '#94a3b8' }}>
                  {sub.short}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Timer display */}
      {isRunning && (
        <div className="text-center mb-6 animate-fade-in">
          <div className="mb-2 text-xs font-display text-text-muted tracking-widest">
            {subjectInfo?.icon} {subjectInfo?.name}
          </div>
          <div 
            className="timer-display font-display font-black text-5xl md:text-6xl"
            style={{ 
              color: subjectInfo?.color,
              textShadow: `0 0 20px ${subjectInfo?.color}80`,
            }}
          >
            {pad(hours)}:{pad(mins)}:{pad(secs)}
          </div>
          <p className="text-text-muted text-xs mt-3 italic">"{quote}"</p>
        </div>
      )}

      {/* Buttons */}
      <div className="space-y-3">
        {!isRunning ? (
          <button
            onClick={startSession}
            className="btn-neon w-full py-4 rounded-xl border border-accent-cyan/40 text-accent-cyan font-display text-sm tracking-widest uppercase bg-accent-cyan/5 hover:bg-accent-cyan/15 hover:border-accent-cyan hover:shadow-[0_0_30px_rgba(0,245,255,0.2)] transition-all duration-300"
          >
            ▶ START SESSION
          </button>
        ) : (
          <div className="flex gap-3">
            <button
              onClick={() => setFocusMode(true)}
              className="btn-neon flex-1 py-3 rounded-xl border border-accent-purple/40 text-accent-purple font-display text-xs tracking-widest hover:bg-accent-purple/10 transition-all"
            >
              🎯 FOCUS MODE
            </button>
            <button
              onClick={() => setIsPaused(p => !p)}
              className="btn-neon px-4 py-3 rounded-xl border border-border text-text-secondary font-display text-xs tracking-widest hover:border-text-muted transition-all"
            >
              {isPaused ? '▶' : '⏸'}
            </button>
            <button
              onClick={stopSession}
              disabled={saving || seconds < 10}
              className="btn-neon flex-1 py-3 rounded-xl border border-accent-red/40 text-accent-red font-display text-xs tracking-widest hover:bg-accent-red/10 transition-all disabled:opacity-40"
            >
              {saving ? '...' : '⏹ STOP'}
            </button>
          </div>
        )}
      </div>

      {seconds > 0 && seconds < 10 && (
        <p className="text-center text-text-muted text-xs mt-2">
          Study for at least 10 seconds to log a session
        </p>
      )}
    </div>
  );
}
