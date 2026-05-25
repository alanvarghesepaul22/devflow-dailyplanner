'use client';

import React, { useState, useMemo } from 'react';
import { usePlanner, getTodayString } from '@/context/PlannerContext';
import { BookOpen, Calendar, HelpCircle, Check, Award, Flame, AlertCircle } from 'lucide-react';

export default function Reflection() {
  const {
    isHydrated,
    logs,
    reflections,
    habits,
    focusSessions,
    saveReflection
  } = usePlanner();

  // State for tonight's inputs
  const [qWentWell, setQWentWell] = useState('');
  const [qDistractions, setQDistractions] = useState('');
  const [qAchievement, setQAchievement] = useState('');
  const [qPriority, setQPriority] = useState('');
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Load today's reflection if already written
  useMemo(() => {
    if (!isHydrated) return;
    const todayStr = getTodayString();
    const todayRef = reflections[todayStr];
    if (todayRef) {
      setQWentWell(todayRef.qWentWell || '');
      setQDistractions(todayRef.qDistractions || '');
      setQAchievement(todayRef.qAchievement || '');
      setQPriority(todayRef.qPriority || '');
    }
  }, [isHydrated, reflections]);

  const handleSave = (e) => {
    e.preventDefault();
    saveReflection({ qWentWell, qDistractions, qAchievement, qPriority });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  // Historic reflections sorted descending
  const historicReflections = useMemo(() => {
    return Object.values(reflections)
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [reflections]);

  // -- Analytics Tallying --
  
  // 1. Weekly deep work hours calculation (Past 7 days)
  const weeklyAnalytics = useMemo(() => {
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const dateStr = getTodayString(-i);
      const d = new Date();
      d.setDate(d.getDate() - i);
      
      const daySessions = focusSessions.filter(s => s.date === dateStr);
      const totalMinutes = daySessions.reduce((sum, s) => sum + s.durationMinutes, 0);
      const hours = parseFloat((totalMinutes / 60).toFixed(1));

      data.push({
        date: dateStr,
        label: d.toLocaleDateString('en-US', { weekday: 'short' }), // "Mon", "Tue"
        hours
      });
    }
    return data;
  }, [focusSessions]);

  const maxWeeklyHours = useMemo(() => {
    const maxVal = Math.max(...weeklyAnalytics.map(d => d.hours), 1.0);
    return Math.max(maxVal, 4.0); // scale target is at least 4h
  }, [weeklyAnalytics]);

  // 2. Distractions tally & habit analysis
  const habitStats = useMemo(() => {
    const list = [];
    const past7Days = Array.from({ length: 7 }, (_, i) => getTodayString(-i));
    
    habits.forEach(habit => {
      let completedCount = 0;
      let failedCount = 0;
      
      past7Days.forEach(dateStr => {
        const dayLogVal = logs[dateStr]?.habits?.[habit.id];
        if (habit.type === 'boolean') {
          if (dayLogVal === true) completedCount++;
          else if (dayLogVal === false) failedCount++;
        } else {
          if (dayLogVal !== undefined) {
            if (Number(dayLogVal) >= habit.target) completedCount++;
            else failedCount++;
          }
        }
      });

      list.push({
        id: habit.id,
        name: habit.name,
        completedCount,
        failedCount,
        successRate: completedCount + failedCount > 0 
          ? Math.round((completedCount / (completedCount + failedCount)) * 100) 
          : 0
      });
    });

    // Find most completed and most failed
    const sortedBySuccess = [...list].sort((a, b) => b.successRate - a.successRate);
    const sortedByFailure = [...list].sort((a, b) => b.failedCount - a.failedCount);
    
    return {
      mostConsistent: sortedBySuccess[0] || null,
      mostFailed: sortedByFailure[0]?.failedCount > 0 ? sortedByFailure[0] : null,
      list
    };
  }, [habits, logs]);

  if (!isHydrated) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div className="skeleton" style={{ height: '60px', width: '100%' }}></div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
          <div className="skeleton" style={{ height: '300px' }}></div>
          <div className="skeleton" style={{ height: '300px' }}></div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* 1. Header Hero Panel */}
      <div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: '700' }}>Daily Reflection & Insights</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Fill out your end-of-day journal, evaluate focus sessions, and explore weekly productivity analytics.</p>
      </div>

      {/* 2. Top Grid: Journal Form vs Analytics graphs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.5rem' }}>
        
        {/* Reflection Journal entry */}
        <div className="glass-card">
          <h3 style={{ fontSize: '1.1rem', marginBottom: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <BookOpen size={18} color="var(--accent-purple)" />
            Tonight's Journal Entry
          </h3>

          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '0.4rem', fontWeight: '500' }}>
                1. What went well today?
              </label>
              <textarea 
                rows="2" 
                placeholder="Identify productive triggers, smooth coding tasks..." 
                value={qWentWell} 
                onChange={(e) => setQWentWell(e.target.value)} 
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '0.4rem', fontWeight: '500' }}>
                2. What distracted you?
              </label>
              <textarea 
                rows="2" 
                placeholder="Identify scroll times, meeting clutter, notification alerts..." 
                value={qDistractions} 
                onChange={(e) => setQDistractions(e.target.value)} 
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '0.4rem', fontWeight: '500' }}>
                3. Biggest achievement of the day?
              </label>
              <textarea 
                rows="2" 
                placeholder="Merging a critical PR, fixing a memory leak, finishing workout..." 
                value={qAchievement} 
                onChange={(e) => setQAchievement(e.target.value)} 
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '0.4rem', fontWeight: '500' }}>
                4. Tomorrow's top priority?
              </label>
              <textarea 
                rows="2" 
                placeholder="Name the key task to tackle first tomorrow..." 
                value={qPriority} 
                onChange={(e) => setQPriority(e.target.value)} 
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' }}>
              {savedSuccess ? (
                <span style={{ color: 'var(--accent-emerald)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.3rem', fontWeight: '600' }}>
                  <Check size={16} /> Saved Successfully!
                </span>
              ) : <div></div>}
              
              <button type="submit" className="btn btn-primary" style={{ minWidth: '130px' }}>
                Save Log
              </button>
            </div>

          </form>
        </div>

        {/* CSS Analytics Charts */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Deep Work Bar Graph */}
          <div className="glass-card">
            <h3 style={{ fontSize: '1.1rem', marginBottom: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Flame size={18} color="var(--accent-purple)" />
              Weekly Deep Work Hours
            </h3>

            {/* Bars Layout */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', height: '140px', padding: '0.5rem 1rem', background: 'var(--bg-primary)', borderRadius: 'var(--border-radius-md)', border: '1px solid var(--border-color)' }}>
              {weeklyAnalytics.map((day, idx) => {
                const heightPercent = Math.max(8, (day.hours / maxWeeklyHours) * 100);
                const isToday = day.date === getTodayString();
                
                return (
                  <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, gap: '0.5rem' }}>
                    <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: isToday ? 'var(--accent-purple)' : 'var(--text-secondary)' }}>
                      {day.hours}h
                    </span>
                    <div style={{ 
                      width: '18px', 
                      height: `${heightPercent}px`, 
                      background: isToday ? 'linear-gradient(to top, var(--accent-purple), #a78bfa)' : 'var(--zinc-700)',
                      borderRadius: '4px 4px 0 0',
                      transition: 'height 0.5s ease',
                      boxShadow: isToday ? '0 0 10px rgba(139, 92, 246, 0.4)' : 'none'
                    }} />
                    <span style={{ fontSize: '0.7rem', color: isToday ? 'var(--text-primary)' : 'var(--text-muted)', fontWeight: isToday ? '700' : '500' }}>
                      {day.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* District & Consistency stats */}
          <div className="glass-card" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            
            {/* Consistent habit */}
            <div style={{ padding: '0.8rem', background: 'rgba(16, 185, 129, 0.04)', border: '1px solid rgba(16, 185, 129, 0.15)', borderRadius: 'var(--border-radius-md)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--accent-emerald)', fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                <Award size={14} /> Most Consistent
              </div>
              {habitStats.mostConsistent ? (
                <div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: '600' }}>{habitStats.mostConsistent.name}</h4>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                    🎯 Success rate: <strong style={{ fontFamily: 'var(--font-mono)' }}>{habitStats.mostConsistent.successRate}%</strong> (Past 7d)
                  </div>
                </div>
              ) : (
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>No habit logs tracked yet.</div>
              )}
            </div>

            {/* Distraction fail */}
            <div style={{ padding: '0.8rem', background: 'rgba(239, 68, 68, 0.04)', border: '1px solid rgba(239, 68, 68, 0.15)', borderRadius: 'var(--border-radius-md)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--color-health)', fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                <AlertCircle size={14} /> Distraction Threat
              </div>
              {habitStats.mostFailed ? (
                <div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: '600' }}>{habitStats.mostFailed.name}</h4>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                    ⚠️ Missed <strong style={{ color: 'var(--color-health)', fontFamily: 'var(--font-mono)' }}>{habitStats.mostFailed.failedCount} times</strong> this week. Focus up!
                  </div>
                </div>
              ) : (
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>You did not fail any habits this week! Perfect!</div>
              )}
            </div>

          </div>

        </div>

      </div>

      {/* 3. Bottom Grid: Historic Journal Log Browse */}
      <div className="glass-card">
        <h3 style={{ fontSize: '1.1rem', marginBottom: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Calendar size={18} color="var(--zinc-400)" />
          Historic Reflection Logs
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '400px', overflowY: 'auto' }}>
          {historicReflections.map((ref) => (
            <div key={ref.date} style={{ padding: '1rem', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius-md)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '0.8rem' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: '700', fontFamily: 'var(--font-mono)', color: 'var(--accent-purple)' }}>
                  {ref.date}
                </span>
                <span className="badge badge-secondary" style={{ fontSize: '0.65rem' }}>Journaled</span>
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', fontSize: '0.85rem' }}>
                {ref.qWentWell && (
                  <div>
                    <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem', fontWeight: '600' }}>👍 WENT WELL:</span>
                    <p style={{ color: 'var(--text-secondary)' }}>"{ref.qWentWell}"</p>
                  </div>
                )}
                {ref.qDistractions && (
                  <div>
                    <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem', fontWeight: '600' }}>⚠️ DISTRACTIONS:</span>
                    <p style={{ color: 'var(--text-secondary)' }}>"{ref.qDistractions}"</p>
                  </div>
                )}
                {ref.qAchievement && (
                  <div>
                    <span style={{ color: 'var(--accent-emerald)', display: 'block', fontSize: '0.75rem', fontWeight: '600' }}>🏆 ACHIEVEMENT:</span>
                    <p style={{ color: 'var(--text-primary)', fontWeight: '500' }}>"{ref.qAchievement}"</p>
                  </div>
                )}
                {ref.qPriority && (
                  <div>
                    <span style={{ color: 'var(--accent-purple)', display: 'block', fontSize: '0.75rem', fontWeight: '600' }}>🚀 TOMORROW PRIORITY:</span>
                    <p style={{ color: 'var(--text-primary)', fontWeight: '500' }}>"{ref.qPriority}"</p>
                  </div>
                )}
              </div>
            </div>
          ))}

          {historicReflections.length === 0 && (
            <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem 0' }}>
              No historic reflections saved. Start filling out tonight's entry to populate!
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
