import { useState } from 'react';
import { useAuth } from './hooks/useAuth';
import { useStudyData } from './hooks/useStudyData';
import AuthPage from './components/auth/AuthPage';
import Navbar from './components/dashboard/Navbar';
import StatsCards from './components/dashboard/StatsCards';
import XPBar from './components/dashboard/XPBar';
import DailyGoal from './components/dashboard/DailyGoal';
import StudySession from './components/session/StudySession';
import RecentSessions from './components/dashboard/RecentSessions';
import SubjectTracker from './components/subjects/SubjectTracker';
import AchievementsGrid from './components/achievements/AchievementsGrid';
import Leaderboard from './components/leaderboard/Leaderboard';
import { MOTIVATIONAL_QUOTES } from './lib/constants';

export default function App() {
  const { user, profile, loading: authLoading } = useAuth();
  const {
    sessions,
    subjectsProgress,
    achievements,
    loading,
    newAchievement,
    setNewAchievement,
    addSession,
    updateSubjectProgress,
    stats,
  } = useStudyData();
  
  const [activeTab, setActiveTab] = useState('dashboard');
  const [dailyGoal, setDailyGoal] = useState(5);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-void">
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-accent-cyan/30 border-t-accent-cyan rounded-full animate-spin mx-auto mb-4" />
          <p className="text-text-muted font-display text-xs tracking-widest">INITIALIZING...</p>
        </div>
      </div>
    );
  }

  if (!user) return <AuthPage />;

  return (
    <div className="min-h-screen bg-void grid-bg">
      <div className="scanline" />
      
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        xp={stats.xp}
        username={profile?.username}
        unlockedCount={achievements.length}
      />

      <main className="md:ml-56 pb-24 md:pb-8">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="font-display text-base tracking-widest text-text-primary">
                {activeTab === 'dashboard' && '⚡ COMMAND CENTER'}
                {activeTab === 'subjects' && '📚 SUBJECT TRACKER'}
                {activeTab === 'achievements' && '🏆 ACHIEVEMENTS'}
                {activeTab === 'leaderboard' && '🏅 LEADERBOARD'}
              </h1>
              {activeTab === 'dashboard' && (
                <p className="text-text-muted text-xs font-body mt-1 italic">
                  "{MOTIVATIONAL_QUOTES[Math.floor(Date.now() / 3600000) % MOTIVATIONAL_QUOTES.length]}"
                </p>
              )}
            </div>
            {activeTab === 'dashboard' && (
              <div className="flex items-center gap-2 text-xs">
                <div className="pulse-dot" />
                <span className="text-accent-green font-display tracking-wider">ONLINE</span>
              </div>
            )}
          </div>

          {loading ? (
            <div className="flex justify-center py-20">
              <div className="w-8 h-8 border-2 border-accent-cyan/30 border-t-accent-cyan rounded-full animate-spin" />
            </div>
          ) : (
            <>
              {activeTab === 'dashboard' && (
                <div className="space-y-4 animate-fade-in">
                  <XPBar xp={stats.xp} />
                  <StatsCards stats={stats} profile={profile} />
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-4">
                      <DailyGoal todaySeconds={stats.todaySeconds} goalHours={dailyGoal} onGoalChange={setDailyGoal} />
                      <StudySession onSessionComplete={addSession} />
                    </div>
                    <RecentSessions sessions={sessions} />
                  </div>
                </div>
              )}
              {activeTab === 'subjects' && (
                <div className="animate-fade-in">
                  <SubjectTracker subjectsProgress={subjectsProgress} onUpdate={updateSubjectProgress} />
                </div>
              )}
              {activeTab === 'achievements' && (
                <div className="animate-fade-in">
                  <AchievementsGrid achievements={achievements} newAchievement={newAchievement} onDismiss={() => setNewAchievement(null)} />
                </div>
              )}
              {activeTab === 'leaderboard' && (
                <div className="animate-fade-in">
                  <Leaderboard />
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {newAchievement && (
        <div className="achievement-popup fixed bottom-6 right-6 z-50 max-w-xs">
          <div className="hud-panel rounded-2xl border-2 border-accent-gold p-5 shadow-[0_0_40px_rgba(251,191,36,0.3)]">
            <div className="flex items-start gap-4">
              <div className="text-4xl animate-bounce">{newAchievement.icon}</div>
              <div className="flex-1">
                <p className="font-display text-xs tracking-widest text-accent-gold mb-1">🏆 ACHIEVEMENT UNLOCKED!</p>
                <p className="font-body font-bold text-text-primary">{newAchievement.name}</p>
                <p className="text-text-muted text-xs mt-1">{newAchievement.desc}</p>
                <p className="text-accent-gold text-xs mt-2 font-mono">+{newAchievement.xpBonus} XP BONUS</p>
              </div>
            </div>
            <button onClick={() => setNewAchievement(null)} className="absolute top-3 right-3 text-text-muted hover:text-text-secondary">✕</button>
          </div>
        </div>
      )}
    </div>
  );
}
