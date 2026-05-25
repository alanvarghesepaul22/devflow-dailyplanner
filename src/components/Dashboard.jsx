'use client';

import React, { useState, useMemo } from 'react';
import { usePlanner, getTodayString } from '@/context/PlannerContext';
import { Play, CheckSquare, Plus, ArrowRight, Zap, Target } from 'lucide-react';
import HabitCard from './HabitCard';

export default function Dashboard({ setActiveTab }) {
  const { 
    isHydrated, 
    tasks, 
    habits, 
    logs, 
    stats, 
    dailyStreak, 
    updateHabitProgress,
    toggleTaskCompleted
  } = usePlanner();



  // Dynamic greeting
  const greeting = useMemo(() => {
    const hours = new Date().getHours();
    if (hours < 12) return 'Good morning, Dev';
    if (hours < 18) return 'Good afternoon, Dev';
    return 'Good evening, Dev';
  }, []);

  // Formatted today's date
  const formattedToday = useMemo(() => {
    return new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }, []);



  // SVG progress ring
  const circleRadius = 45;
  const circumference = 2 * Math.PI * circleRadius;
  const strokeDashoffset = useMemo(() => {
    const score = stats.focusScore || 0;
    return circumference - (score / 100) * circumference;
  }, [stats.focusScore, circumference]);

  if (!isHydrated) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div className="skeleton" style={{ height: '80px', width: '100%' }}></div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem' }}>
          <div className="skeleton" style={{ height: '220px' }}></div>
          <div className="skeleton" style={{ height: '220px' }}></div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* 1. Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: 'clamp(1.4rem, 4vw, 2rem)', marginBottom: '0.2rem', fontWeight: '700', letterSpacing: '-0.02em' }}>
            {greeting} <span style={{ color: 'var(--accent-purple)' }}>_</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
            {formattedToday}
          </p>
        </div>
        
        {/* Dynamic Streak Badge */}
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.5rem 0.9rem', borderRadius: 'var(--border-radius-md)', flexShrink: 0 }}>
          <Zap size={20} color="#f59e0b" fill="#f59e0b" style={{ filter: 'drop-shadow(0 0 5px rgba(245, 158, 11, 0.4))' }} />
          <div>
            <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: '600', letterSpacing: '0.05em' }}>Streak</div>
            <div style={{ fontSize: '1rem', fontWeight: '700', fontFamily: 'var(--font-mono)' }}>{dailyStreak} Days</div>
          </div>
        </div>
      </div>

      {/* 2. Metrics Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(260px, 100%), 1fr))', gap: '1rem' }}>
        
        {/* Focus Score Card */}
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1.2rem', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '140px' }}>
            <h3 style={{ fontSize: '0.95rem', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Target size={15} color="var(--accent-purple)" /> Focus Score
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.8rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Tasks Done:</span>
                <span>{stats.tasksCompleted}/{stats.tasksTotal}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Habits Ticked:</span>
                <span>{stats.habitsCompleted}/{stats.habitsTotal}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Deep Work:</span>
                <span>{stats.deepWorkHours} hrs</span>
              </div>
            </div>
          </div>
          
          <div style={{ position: 'relative', width: '90px', height: '90px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto', flexShrink: 0 }}>
            <svg width="90" height="90" style={{ transform: 'rotate(-90deg)' }}>
              <circle cx="45" cy="45" r={circleRadius} fill="transparent" stroke="var(--zinc-800)" strokeWidth="6" />
              <circle
                cx="45" cy="45" r={circleRadius}
                fill="transparent"
                stroke="var(--accent-purple)"
                strokeWidth="6"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                style={{ transition: 'stroke-dashoffset 0.8s ease-in-out', filter: 'drop-shadow(0 0 4px rgba(139, 92, 246, 0.4))' }}
              />
            </svg>
            <div style={{ position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <span style={{ fontSize: '1.15rem', fontWeight: '700', fontFamily: 'var(--font-mono)' }}>{stats.focusScore}%</span>
            </div>
          </div>
        </div>

        {/* Active Time Block */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.8rem' }}>
          <div>
            <h3 style={{ fontSize: '0.95rem', marginBottom: '0.6rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Play size={15} color="var(--accent-cyan)" /> Active Time Slot
            </h3>
            
            {stats.currentTaskBlock ? (
              <div style={{ padding: '0.6rem 0.8rem', background: 'var(--bg-primary)', borderRadius: 'var(--border-radius-md)', borderLeft: '3px solid var(--accent-purple)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem', flexWrap: 'wrap', gap: '0.3rem' }}>
                  <span className={`badge badge-${stats.currentTaskBlock.category}`} style={{ fontSize: '0.6rem', padding: '0.1rem 0.3rem' }}>
                    {stats.currentTaskBlock.category}
                  </span>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
                    {stats.currentTaskBlock.startTime} - {stats.currentTaskBlock.endTime}
                  </span>
                </div>
                <h4 style={{ fontSize: '0.92rem', fontWeight: '600', wordBreak: 'break-word' }}>{stats.currentTaskBlock.title}</h4>
                {stats.currentTaskBlock.notes && (
                  <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontStyle: 'italic', marginTop: '0.2rem', wordBreak: 'break-word' }}>"{stats.currentTaskBlock.notes}"</p>
                )}
              </div>
            ) : (
              <div style={{ padding: '0.8rem', textAlign: 'center', color: 'var(--text-muted)', border: '1px dashed var(--border-color)', borderRadius: 'var(--border-radius-md)' }}>
                <p style={{ fontSize: '0.82rem' }}>No task scheduled right now.</p>
                <button className="btn btn-secondary" onClick={() => setActiveTab('timetable')} style={{ marginTop: '0.5rem', padding: '0.3rem 0.6rem', fontSize: '0.72rem' }}>
                  Edit Timeline
                </button>
              </div>
            )}
          </div>
          
          <button className="btn btn-primary" onClick={() => setActiveTab('focus')} style={{ fontSize: '0.82rem', padding: '0.45rem 0.8rem' }}>
            <Zap size={12} /> Enter Focus Room
          </button>
        </div>
      </div>



      {/* 4. Habit Board + Checklist */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(260px, 100%), 1fr))', gap: '1rem' }}>
        
        {/* Habit Quick Board */}
        <div className="glass-card">
          <h3 style={{ fontSize: '0.95rem', marginBottom: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Zap size={15} color="var(--accent-cyan)" /> Habit Board
          </h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {habits.map((habit) => (
              <HabitCard
                key={habit.id}
                habit={habit}
                logs={logs}
                onProgressUpdate={updateHabitProgress}
                variant="dashboard"
              />
            ))}
            {habits.length === 0 && (
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', textAlign: 'center', padding: '1rem 0' }}>No habits set. Go to Habit Tracker to add some.</p>
            )}
          </div>
        </div>

        {/* Today's Checklist */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem', gap: '0.5rem' }}>
            <h3 style={{ fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <CheckSquare size={15} color="var(--accent-purple)" /> Today's Checklist
            </h3>
            <button className="btn btn-secondary" onClick={() => setActiveTab('timetable')} style={{ padding: '0.2rem 0.5rem', fontSize: '0.72rem' }}>
              <Plus size={11} /> Add
            </button>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1, maxHeight: '300px', overflowY: 'auto' }}>
            {tasks.map((task) => (
              <div 
                key={task.id}
                style={{ 
                  padding: '0.5rem 0.7rem', 
                  borderRadius: 'var(--border-radius-sm)', 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '0.5rem',
                  background: task.completed ? 'rgba(0,0,0,0.15)' : 'var(--bg-secondary)',
                  borderLeft: `3px solid var(--color-${task.category})`,
                  border: `1px solid var(--border-color)`,
                  borderLeftWidth: '3px'
                }}
              >
                <label className="custom-checkbox-container" style={{ paddingLeft: '22px', flexShrink: 0 }}>
                  <input 
                    type="checkbox" 
                    checked={task.completed} 
                    onChange={() => toggleTaskCompleted(task.id)}
                  />
                  <span className="checkmark" style={{ width: '15px', height: '15px' }}></span>
                </label>
                
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ 
                    fontSize: '0.82rem', 
                    fontWeight: '500', 
                    color: task.completed ? 'var(--text-muted)' : 'var(--text-primary)',
                    textDecoration: task.completed ? 'line-through' : 'none',
                    wordBreak: 'break-word'
                  }}>
                    {task.title}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                    {task.startTime} – {task.endTime}
                  </div>
                </div>
              </div>
            ))}
            
            {tasks.length === 0 && (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '1.5rem 0', fontSize: '0.82rem' }}>
                No tasks planned.
              </div>
            )}
          </div>

          <div style={{ marginTop: '0.8rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.7rem', display: 'flex', justifyContent: 'flex-end' }}>
            <button className="btn btn-secondary" onClick={() => setActiveTab('timetable')} style={{ fontSize: '0.72rem', padding: '0.3rem 0.6rem' }}>
              Timeline <ArrowRight size={11} />
            </button>
          </div>
        </div>
      </div>



    </div>
  );
}
