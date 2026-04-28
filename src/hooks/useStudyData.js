import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './useAuth';
import { SUBJECTS, ACHIEVEMENTS, calculateXP } from '../lib/constants';
import { startOfDay, startOfWeek, isAfter, subDays, format } from 'date-fns';

export function useStudyData() {
  const { user } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [subjectsProgress, setSubjectsProgress] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newAchievement, setNewAchievement] = useState(null);

  const fetchAll = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    
    const [sessRes, subRes, achRes] = await Promise.all([
      supabase.from('sessions').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
      supabase.from('subjects_progress').select('*').eq('user_id', user.id),
      supabase.from('achievements').select('*').eq('user_id', user.id),
    ]);
    
    setSessions(sessRes.data || []);
    setSubjectsProgress(subRes.data || []);
    setAchievements(achRes.data || []);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const addSession = async (subject, duration) => {
    const { data, error } = await supabase.from('sessions').insert({
      user_id: user.id,
      subject,
      duration,
      created_at: new Date().toISOString(),
    }).select().single();
    
    if (error) throw error;
    
    const newSessions = [data, ...sessions];
    setSessions(newSessions);
    
    // Update subject hours
    await updateSubjectHours(subject, duration);
    
    // Check achievements
    await checkAchievements(newSessions, subjectsProgress);
    
    return data;
  };

  const updateSubjectHours = async (subjectId, additionalSeconds) => {
    const existing = subjectsProgress.find(s => s.subject_name === subjectId);
    
    if (existing) {
      const newHours = (existing.hours || 0) + additionalSeconds / 3600;
      const { data } = await supabase
        .from('subjects_progress')
        .update({ hours: newHours, status: existing.status === 'not_started' ? 'in_progress' : existing.status })
        .eq('user_id', user.id)
        .eq('subject_name', subjectId)
        .select().single();
      
      setSubjectsProgress(prev => prev.map(s => s.subject_name === subjectId ? data : s));
    } else {
      const { data } = await supabase.from('subjects_progress').insert({
        user_id: user.id,
        subject_name: subjectId,
        hours: additionalSeconds / 3600,
        pyqs: 0,
        confidence: 0,
        status: 'in_progress',
      }).select().single();
      
      setSubjectsProgress(prev => [...prev, data]);
    }
  };

  const updateSubjectProgress = async (subjectId, updates) => {
    const existing = subjectsProgress.find(s => s.subject_name === subjectId);
    
    if (existing) {
      const { data } = await supabase
        .from('subjects_progress')
        .update(updates)
        .eq('user_id', user.id)
        .eq('subject_name', subjectId)
        .select().single();
      
      setSubjectsProgress(prev => prev.map(s => s.subject_name === subjectId ? data : s));
    } else {
      const { data } = await supabase.from('subjects_progress').insert({
        user_id: user.id,
        subject_name: subjectId,
        hours: 0,
        pyqs: 0,
        confidence: 0,
        status: 'not_started',
        ...updates,
      }).select().single();
      
      setSubjectsProgress(prev => [...prev, data]);
    }
    
    // Check achievements after update
    await checkAchievements(sessions, subjectsProgress);
  };

  const checkAchievements = async (currentSessions, currentSubjects) => {
    const existingIds = achievements.map(a => a.achievement_id);
    const toUnlock = [];

    const totalSeconds = currentSessions.reduce((sum, s) => sum + s.duration, 0);
    const totalHours = totalSeconds / 3600;
    const totalPYQs = currentSubjects.reduce((sum, s) => sum + (s.pyqs || 0), 0);

    // First session
    if (!existingIds.includes('first_session') && currentSessions.length >= 1) {
      toUnlock.push('first_session');
    }

    // 10 hours
    if (!existingIds.includes('ten_hours') && totalHours >= 10) {
      toUnlock.push('ten_hours');
    }

    // 100 PYQs
    if (!existingIds.includes('hundred_pyqs') && totalPYQs >= 100) {
      toUnlock.push('hundred_pyqs');
    }

    // 7 day streak
    const streak = calculateStreak(currentSessions);
    if (!existingIds.includes('seven_day_streak') && streak >= 7) {
      toUnlock.push('seven_day_streak');
    }

    // All subjects started
    const startedSubjects = new Set(currentSubjects.filter(s => s.status !== 'not_started').map(s => s.subject_name));
    if (!existingIds.includes('all_subjects') && startedSubjects.size >= SUBJECTS.length) {
      toUnlock.push('all_subjects');
    }

    // Night owl (session after midnight)
    const hasNightSession = currentSessions.some(s => {
      const hour = new Date(s.created_at).getHours();
      return hour >= 0 && hour < 4;
    });
    if (!existingIds.includes('night_owl') && hasNightSession) {
      toUnlock.push('night_owl');
    }

    // Marathon - 4+ hours in a day
    const todaySeconds = currentSessions
      .filter(s => isAfter(new Date(s.created_at), startOfDay(new Date())))
      .reduce((sum, s) => sum + s.duration, 0);
    if (!existingIds.includes('marathon') && todaySeconds >= 4 * 3600) {
      toUnlock.push('marathon');
    }

    // 100 total hours
    if (!existingIds.includes('century') && totalHours >= 100) {
      toUnlock.push('century');
    }

    // Subject master
    const hasDone = currentSubjects.some(s => s.status === 'done');
    if (!existingIds.includes('subject_master') && hasDone) {
      toUnlock.push('subject_master');
    }

    if (toUnlock.length > 0) {
      const inserts = toUnlock.map(id => ({ user_id: user.id, achievement_id: id }));
      const { data } = await supabase.from('achievements').insert(inserts).select();
      
      if (data && data.length > 0) {
        setAchievements(prev => [...prev, ...data]);
        // Show the last unlocked achievement as notification
        const achDef = ACHIEVEMENTS.find(a => a.id === toUnlock[toUnlock.length - 1]);
        if (achDef) setNewAchievement(achDef);
      }
    }
  };

  const calculateStreak = (sessionList) => {
    if (!sessionList.length) return 0;
    
    const studyDays = new Set(
      sessionList.map(s => format(new Date(s.created_at), 'yyyy-MM-dd'))
    );
    
    let streak = 0;
    let currentDate = new Date();
    
    while (true) {
      const dateStr = format(currentDate, 'yyyy-MM-dd');
      if (studyDays.has(dateStr)) {
        streak++;
        currentDate = subDays(currentDate, 1);
      } else {
        break;
      }
    }
    
    return streak;
  };

  // Computed stats
  const totalSeconds = sessions.reduce((sum, s) => sum + s.duration, 0);
  
  const todaySeconds = sessions
    .filter(s => isAfter(new Date(s.created_at), startOfDay(new Date())))
    .reduce((sum, s) => sum + s.duration, 0);
  
  const weekSeconds = sessions
    .filter(s => isAfter(new Date(s.created_at), startOfWeek(new Date())))
    .reduce((sum, s) => sum + s.duration, 0);
  
  const streak = calculateStreak(sessions);
  const xp = calculateXP(sessions, subjectsProgress);
  const totalPYQs = subjectsProgress.reduce((sum, s) => sum + (s.pyqs || 0), 0);

  return {
    sessions,
    subjectsProgress,
    achievements,
    loading,
    newAchievement,
    setNewAchievement,
    addSession,
    updateSubjectProgress,
    fetchAll,
    stats: {
      totalSeconds,
      todaySeconds,
      weekSeconds,
      streak,
      xp,
      totalPYQs,
    },
  };
}
