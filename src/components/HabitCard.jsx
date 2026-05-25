'use client';

import React, { useMemo } from 'react';
import { Trash2 } from 'lucide-react';
import { getTodayString } from '@/context/PlannerContext';
import { isHabitComplete } from '@/lib/streakUtils';
import { getLastNDays, isToday } from '@/lib/dateUtils';
import { BADGE_TEXT, FLEX_BETWEEN } from '@/lib/styleConstants';

/**
 * Reusable HabitCard component used in Dashboard, Habits, and Reflection
 * Eliminates ~150 lines of duplicated habit rendering logic
 * 
 * @param {Object} habit - Habit object with id, name, type, target, streak, longestStreak
 * @param {Object} logs - All logs from context
 * @param {Function} onProgressUpdate - Callback to update habit progress
 * @param {Function} onDelete - Callback to delete habit
 * @param {string} variant - Display variant: 'dashboard' | 'habits' | 'compact'
 */
export default function HabitCard({
  habit,
  logs = {},
  onProgressUpdate,
  onDelete,
  variant = 'habits'
}) {
  const todayStr = getTodayString();
  const todayLogVal = logs[todayStr]?.habits?.[habit.id];
  const isCompleted = isHabitComplete(todayLogVal, habit.type, habit.target);

  const weekDays = useMemo(() => getLastNDays(7), []);

  // For boolean habits
  if (habit.type === 'boolean') {
    if (variant === 'dashboard' || variant === 'compact') {
      return (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '0.5rem 0.75rem',
            background: 'var(--bg-secondary)',
            borderRadius: 'var(--border-radius-sm)',
            border: '1px solid var(--border-color)',
            gap: '0.5rem'
          }}
        >
          <label
            className="custom-checkbox-container"
            style={{
              fontSize: '0.83rem',
              color: isCompleted ? 'var(--text-muted)' : 'var(--text-primary)',
              textDecoration: isCompleted ? 'line-through' : 'none',
              wordBreak: 'break-word',
              flex: 1
            }}
          >
            <input
              type="checkbox"
              checked={isCompleted}
              onChange={(e) => onProgressUpdate(habit.id, e.target.checked)}
            />
            <span className="checkmark"></span>
            {habit.name}
          </label>
          <span style={BADGE_TEXT}>
            🔥 {habit.streak}d
          </span>
        </div>
      );
    }

    // Full card variant
    return (
      <div
        className="glass-card"
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
          borderTop: `4px solid ${isCompleted ? 'var(--accent-emerald)' : 'var(--border-color)'}`,
          transition: 'border-color 0.3s ease'
        }}
      >
        {/* Card Header */}
        <div style={FLEX_BETWEEN}>
          <h3
            style={{
              fontSize: '1rem',
              fontWeight: '600',
              color: isCompleted ? 'var(--text-muted)' : 'var(--text-primary)',
              flex: 1,
              minWidth: 0
            }}
          >
            {habit.name}
          </h3>
          {onDelete && (
            <button
              className="btn btn-secondary"
              onClick={() => onDelete(habit.id)}
              style={{ padding: '0.35rem', minWidth: 'auto' }}
              title="Delete habit"
            >
              <Trash2 size={15} />
            </button>
          )}
        </div>

        {/* Streak Stats */}
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '0.55rem', fontSize: '0.78rem', flexWrap: 'wrap' }}>
          <span style={{ color: 'var(--text-secondary)' }}>
            🔥 Streak: <strong style={{ color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)' }}>{habit.streak} days</strong>
          </span>
          <span style={{ color: 'var(--text-secondary)' }}>
            🏆 Best: <strong style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>{habit.longestStreak} days</strong>
          </span>
        </div>

        {/* Weekly Dot Strip */}
        <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.55rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '0.25rem', textAlign: 'center' }}>
            {weekDays.map((day) => {
              const dayLogVal = logs[day.dateStr]?.habits?.[habit.id];
              const isDayComplete = isHabitComplete(dayLogVal, habit.type, habit.target);
              const isDayToday = isToday(day.dateStr);

              let dotBg = '#18181b';
              let dotBorder = '1px solid var(--border-color)';
              if (isDayComplete) {
                dotBg = 'var(--accent-emerald)';
                dotBorder = '1px solid transparent';
              } else if (isDayToday) {
                dotBorder = '1px solid var(--accent-purple)';
              }

              return (
                <div key={day.dateStr} title={`${day.dayName} (${day.formattedDate})`}>
                  <div style={{ fontSize: '0.6rem', color: isDayToday ? 'var(--accent-purple)' : 'var(--text-muted)', fontWeight: isDayToday ? '700' : '500', marginBottom: '0.2rem' }}>
                    {day.label}
                  </div>
                  <div
                    style={{
                      height: '12px',
                      width: '12px',
                      borderRadius: '50%',
                      background: dotBg,
                      border: dotBorder,
                      margin: '0 auto',
                      boxShadow: isDayComplete ? '0 0 5px rgba(16, 185, 129, 0.4)' : 'none'
                    }}
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Completion Toggle */}
        <label className="custom-checkbox-container" style={{ fontSize: '0.85rem' }}>
          <input
            type="checkbox"
            checked={isCompleted}
            onChange={(e) => onProgressUpdate(habit.id, e.target.checked)}
          />
          <span className="checkmark"></span>
          Mark as done today
        </label>
      </div>
    );
  }

  // For numeric habits
  const currentVal = Number(todayLogVal) || 0;

  if (variant === 'dashboard' || variant === 'compact') {
    return (
      <div
        style={{
          padding: '0.6rem 0.75rem',
          background: 'var(--bg-secondary)',
          borderRadius: 'var(--border-radius-sm)',
          border: '1px solid var(--border-color)'
        }}
      >
        <div style={FLEX_BETWEEN}>
          <span style={{ fontSize: '0.83rem', color: isCompleted ? 'var(--text-muted)' : 'var(--text-primary)', fontWeight: '500', wordBreak: 'break-word', flex: 1 }}>
            {habit.name}
          </span>
          <span style={BADGE_TEXT}>
            🔥 {habit.streak}d
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.4rem' }}>
          <div style={{ flex: 1, height: '4px', background: 'var(--bg-primary)', borderRadius: '2px', overflow: 'hidden' }}>
            <div
              style={{
                width: `${Math.min(100, (currentVal / habit.target) * 100)}%`,
                height: '100%',
                background: isCompleted ? 'var(--accent-emerald)' : 'var(--accent-cyan)',
                borderRadius: '2px',
                transition: 'width 0.3s ease'
              }}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <button className="btn btn-secondary" onClick={() => onProgressUpdate(habit.id, Math.max(0, currentVal - 1))} style={{ padding: '0.15rem 0.4rem', fontSize: '0.75rem', minWidth: '22px' }}>-</button>
            <span style={{ fontSize: '0.72rem', fontFamily: 'var(--font-mono)', minWidth: '38px', textAlign: 'center' }}>{currentVal}/{habit.target}</span>
            <button className="btn btn-secondary" onClick={() => onProgressUpdate(habit.id, currentVal + 1)} style={{ padding: '0.15rem 0.4rem', fontSize: '0.75rem', minWidth: '22px' }}>+</button>
          </div>
        </div>
      </div>
    );
  }

  // Full card variant for numeric habits
  return (
    <div
      className="glass-card"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        borderTop: `4px solid ${isCompleted ? 'var(--accent-emerald)' : 'var(--border-color)'}`,
        transition: 'border-color 0.3s ease'
      }}
    >
      {/* Card Header */}
      <div style={FLEX_BETWEEN}>
        <h3 style={{ fontSize: '1rem', fontWeight: '600', color: isCompleted ? 'var(--text-muted)' : 'var(--text-primary)' }}>
          {habit.name}
        </h3>
        {onDelete && (
          <button className="btn btn-secondary" onClick={() => onDelete(habit.id)} style={{ padding: '0.35rem', minWidth: 'auto' }} title="Delete habit">
            <Trash2 size={15} />
          </button>
        )}
      </div>

      {/* Streak Stats */}
      <div style={{ display: 'flex', gap: '1rem', fontSize: '0.78rem' }}>
        <span style={{ color: 'var(--text-secondary)' }}>
          🔥 Streak: <strong style={{ color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)' }}>{habit.streak} days</strong>
        </span>
        <span style={{ color: 'var(--text-secondary)' }}>
          🏆 Best: <strong style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>{habit.longestStreak} days</strong>
        </span>
      </div>

      {/* Progress Section */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
          <span style={{ color: 'var(--text-secondary)' }}>Today's Progress:</span>
          <strong style={{ fontFamily: 'var(--font-mono)' }}>{currentVal} / {habit.target}</strong>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ flex: 1, height: '6px', background: 'var(--zinc-800)', borderRadius: '3px', overflow: 'hidden' }}>
            <div
              style={{
                width: `${Math.min(100, (currentVal / habit.target) * 100)}%`,
                height: '100%',
                background: isCompleted ? 'var(--accent-emerald)' : 'var(--accent-cyan)',
                borderRadius: '3px',
                transition: 'width 0.3s ease'
              }}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <button className="btn btn-secondary" onClick={() => onProgressUpdate(habit.id, Math.max(0, currentVal - 1))} style={{ padding: '0.2rem 0.5rem', fontSize: '0.8rem' }}>−</button>
            <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', minWidth: '45px', textAlign: 'center' }}>{currentVal}/{habit.target}</span>
            <button className="btn btn-secondary" onClick={() => onProgressUpdate(habit.id, currentVal + 1)} style={{ padding: '0.2rem 0.5rem', fontSize: '0.8rem' }}>+</button>
          </div>
        </div>
      </div>
    </div>
  );
}
