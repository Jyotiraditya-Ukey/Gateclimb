import { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn, signUp } = useAuth();

  const handleSubmit = async () => {
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        await signIn(email, password);
      } else {
        if (!username.trim()) throw new Error('Username is required');
        await signUp(email, password, username);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid-bg flex items-center justify-center relative overflow-hidden">
      {/* Background orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-accent-cyan/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent-purple/5 rounded-full blur-3xl pointer-events-none" />
      
      <div className="scanline" />

      <div className="relative z-10 w-full max-w-md px-4">
        {/* Logo */}
        <div className="text-center mb-10 animate-fade-in">
          <div className="inline-flex items-center gap-2 mb-4">
            <div className="text-4xl">⚡</div>
            <h1 className="font-display text-3xl font-black glow-cyan text-accent-cyan tracking-widest">
              GATE.CS
            </h1>
          </div>
          <p className="text-text-secondary font-body text-lg tracking-wider">
            TRACKER — LEVEL UP YOUR PREP
          </p>
          <div className="mt-3 flex justify-center gap-1">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="w-2 h-2 rounded-full bg-accent-cyan/30" 
                style={{ animationDelay: `${i * 0.2}s` }} />
            ))}
          </div>
        </div>

        {/* Panel */}
        <div className="hud-panel rounded-2xl p-8 border border-border corner-tl corner-br relative">
          {/* Mode tabs */}
          <div className="flex mb-8 bg-void rounded-lg p-1">
            {['login', 'signup'].map(m => (
              <button
                key={m}
                onClick={() => { setMode(m); setError(''); }}
                className={`flex-1 py-2 rounded-md font-display text-xs tracking-widest uppercase transition-all duration-300 ${
                  mode === m
                    ? 'bg-accent-cyan/10 text-accent-cyan border border-accent-cyan/30 shadow-[0_0_15px_rgba(0,245,255,0.1)]'
                    : 'text-text-muted hover:text-text-secondary'
                }`}
              >
                {m === 'login' ? 'Sign In' : 'Join Now'}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {mode === 'signup' && (
              <div className="animate-slide-in">
                <label className="block text-xs font-display text-accent-cyan/70 tracking-widest mb-2">
                  CALLSIGN (USERNAME)
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="Enter your callsign..."
                  className="w-full bg-void border border-border rounded-lg px-4 py-3 text-text-primary font-body text-base placeholder-text-muted focus:outline-none focus:border-accent-cyan/50 focus:shadow-[0_0_15px_rgba(0,245,255,0.1)] transition-all"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-display text-accent-cyan/70 tracking-widest mb-2">
                EMAIL
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="w-full bg-void border border-border rounded-lg px-4 py-3 text-text-primary font-body text-base placeholder-text-muted focus:outline-none focus:border-accent-cyan/50 focus:shadow-[0_0_15px_rgba(0,245,255,0.1)] transition-all"
                onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              />
            </div>

            <div>
              <label className="block text-xs font-display text-accent-cyan/70 tracking-widest mb-2">
                PASSWORD
              </label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-void border border-border rounded-lg px-4 py-3 text-text-primary font-body text-base placeholder-text-muted focus:outline-none focus:border-accent-cyan/50 focus:shadow-[0_0_15px_rgba(0,245,255,0.1)] transition-all"
                onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              />
            </div>

            {error && (
              <div className="bg-accent-red/10 border border-accent-red/30 rounded-lg px-4 py-3 text-accent-red text-sm font-body">
                ⚠ {error}
              </div>
            )}

            <button
              onClick={handleSubmit}
              disabled={loading}
              className="btn-neon w-full mt-2 py-3 rounded-lg font-display text-sm tracking-widest uppercase bg-accent-cyan/10 border border-accent-cyan/40 text-accent-cyan hover:bg-accent-cyan/20 hover:border-accent-cyan hover:shadow-[0_0_25px_rgba(0,245,255,0.3)] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-accent-cyan/30 border-t-accent-cyan rounded-full animate-spin" />
                  Initializing...
                </span>
              ) : mode === 'login' ? '▶ Enter Arena' : '⚡ Create Account'}
            </button>
          </div>
        </div>

        {/* Tagline */}
        <p className="text-center text-text-muted text-xs mt-6 font-body tracking-wider">
          Join thousands preparing for GATE 2026
        </p>
      </div>
    </div>
  );
}
