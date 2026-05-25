'use client';

import React, { useState, useMemo } from 'react';
import { usePlanner, getTodayString } from '@/context/PlannerContext';
import { Plus, Trash2, Zap, PlusCircle } from 'lucide-react';
import HabitCard from './HabitCard';

export default function Habits() {
  const {
    isHydrated,
    habits,
    logs,
    addHabit,
    updateHabitProgress,
    deleteHabit
  } = usePlanner();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [name, setName] = useState('');
  const [type, setType] = useState('boolean');
  const [target, setTarget] = useState(1);

  // Mon-Sun date strings for current week
  const weekDays = useMemo(() => {
    const list = [];
    const today = new Date();
    const currentDay = today.getDay();
    const distanceToMonday = currentDay === 0 ? -6 : 1 - currentDay;
    
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(today.getDate() + distanceToMonday + i);
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const dateStr = `${year}-${month}-${day}`;
      list.push({
        dateStr,
        label: d.toLocaleDateString('en-US', { weekday: 'narrow' }),
        dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
        formattedDate: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      });
    }
    return list;
  }, []);

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    addHabit({ name, type, target: type === 'numeric' ? Number(target) || 1 : 1 });
    setName('');
    setType('boolean');
    setTarget(1);
    setIsFormOpen(false);
  };

  if (!isHydrated) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div className="skeleton" style={{ height: '60px', width: '100%' }}></div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.2rem' }}>
          <div className="skeleton" style={{ height: '200px' }}></div>
          <div className="skeleton" style={{ height: '200px' }}></div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h1 style={{ fontSize: 'clamp(1.3rem, 4vw, 1.8rem)', fontWeight: '700' }}>Habit & Discipline Board</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '0.2rem' }}>Track habits, avoid distractions, and maintain consistency streaks.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setIsFormOpen(!isFormOpen)} style={{ flexShrink: 0 }}>
          <Plus size={15} /> {isFormOpen ? 'Close' : 'Add Habit'}
        </button>
      </div>

      {/* Add Habit Form — always shows on top on mobile, slides in */}
      {isFormOpen && (
        <div className="glass-card" style={{ border: '1px solid var(--accent-cyan)' }}>
          <h3 style={{ fontSize: '1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <PlusCircle size={15} color="var(--accent-cyan)" /> Configure New Goal
          </h3>

          <form onSubmit={handleFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.25rem', fontWeight: '500' }}>
                Habit Name *
              </label>
              <input 
                type="text" 
                required
                placeholder="e.g. No Scrolling or Drink 3L Water" 
                value={name} 
                onChange={(e) => setName(e.target.value)} 
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(160px, 100%), 1fr))', gap: '0.75rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.25rem', fontWeight: '500' }}>
                  Goal Type
                </label>
                <select value={type} onChange={(e) => setType(e.target.value)}>
                  <option value="boolean">Boolean (Yes / No)</option>
                  <option value="numeric">Numeric (Counter)</option>
                </select>
              </div>

              {type === 'numeric' && (
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.25rem', fontWeight: '500' }}>
                    Daily Target Count
                  </label>
                  <input 
                    type="number" 
                    min="1"
                    value={target} 
                    onChange={(e) => setTarget(e.target.value)} 
                  />
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.25rem' }}>
              <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                Create Habit
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => setIsFormOpen(false)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Habit Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))', gap: '1.2rem' }}>
        {habits.map((habit) => (
          <HabitCard
            key={habit.id}
            habit={habit}
            logs={logs}
            onProgressUpdate={updateHabitProgress}
            onDelete={deleteHabit}
            variant="habits"
          />
        ))}

        {habits.length === 0 && (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', color: 'var(--text-muted)', padding: '3.5rem 1rem', border: '2px dashed var(--border-color)', borderRadius: 'var(--border-radius-lg)', background: 'var(--bg-secondary)' }}>
            <Zap size={42} style={{ marginBottom: '0.8rem', color: 'var(--zinc-700)' }} />
            <h3>No habits configured yet</h3>
            <p style={{ fontSize: '0.85rem', marginTop: '0.4rem' }}>Start building discipline! Create daily check-off habits or tracking milestones.</p>
            <button className="btn btn-primary" onClick={() => setIsFormOpen(true)} style={{ marginTop: '0.9rem' }}>
              Setup First Habit
            </button>
          </div>
        )}
      </div>

    </div>
  );
}
