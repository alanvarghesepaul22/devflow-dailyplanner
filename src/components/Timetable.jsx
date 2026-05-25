'use client';

import React, { useState, useMemo } from 'react';
import { usePlanner } from '@/context/PlannerContext';
import { Plus, Trash2, Edit2, AlertTriangle, Calendar, Clock } from 'lucide-react';

export default function Timetable() {
  const { 
    isHydrated, 
    tasks, 
    addTask, 
    updateTask, 
    deleteTask, 
    toggleTaskCompleted 
  } = usePlanner();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [category, setCategory] = useState('work');
  const [notes, setNotes] = useState('');
  const [recurring, setRecurring] = useState(false);

  // Collision detection
  const collisions = useMemo(() => {
    const list = [];
    const sorted = [...tasks].sort((a, b) => a.startTime.localeCompare(b.startTime));
    for (let i = 0; i < sorted.length; i++) {
      for (let j = i + 1; j < sorted.length; j++) {
        const A = sorted[i], B = sorted[j];
        if (A.startTime < B.endTime && B.startTime < A.endTime) {
          list.push({ idA: A.id, idB: B.id, titleA: A.title, titleB: B.title });
        }
      }
    }
    return list;
  }, [tasks]);

  const hasCollision = (id) => collisions.some(c => c.idA === id || c.idB === id);

  const handleEditClick = (task) => {
    setEditingId(task.id);
    setTitle(task.title);
    setStartTime(task.startTime);
    setEndTime(task.endTime);
    setCategory(task.category);
    setNotes(task.notes);
    setRecurring(task.recurring);
    setIsFormOpen(true);
  };

  const handleOpenAddForm = () => {
    setEditingId(null);
    setTitle('');
    setStartTime('09:00');
    setEndTime('10:00');
    setCategory('work');
    setNotes('');
    setRecurring(false);
    setIsFormOpen(true);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    const taskData = { title, startTime, endTime, category, notes, recurring };
    if (editingId) { updateTask(editingId, taskData); }
    else { addTask(taskData); }
    setIsFormOpen(false);
    setEditingId(null);
  };

  const shiftTaskTime = (id, direction) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    const [sH, sM] = task.startTime.split(':').map(Number);
    const [eH, eM] = task.endTime.split(':').map(Number);
    const shift = direction === 'up' ? -15 : 15;
    const newStart = sH * 60 + sM + shift;
    const newEnd = eH * 60 + eM + shift;
    if (newStart < 0 || newEnd > 24 * 60) return;
    const fmt = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
    updateTask(id, { startTime: fmt(newStart), endTime: fmt(newEnd) });
  };

  if (!isHydrated) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div className="skeleton" style={{ height: '60px', width: '100%' }}></div>
        <div className="skeleton" style={{ height: '400px', width: '100%' }}></div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h1 style={{ fontSize: 'clamp(1.3rem, 4vw, 1.8rem)', fontWeight: '700' }}>Timetable Planner</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '0.2rem' }}>Block your day and prevent timeline overlaps.</p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenAddForm} style={{ flexShrink: 0 }}>
          <Plus size={15} /> Block Time Slot
        </button>
      </div>

      {/* Collision Warning */}
      {collisions.length > 0 && (
        <div className="glass-card" style={{ borderLeft: '4px solid var(--color-health)', background: 'rgba(239, 68, 68, 0.06)', display: 'flex', gap: '0.75rem', alignItems: 'flex-start', padding: '0.9rem' }}>
          <AlertTriangle color="var(--color-health)" size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <div style={{ fontWeight: '600', fontSize: '0.88rem' }}>Scheduling Collisions Detected</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
              {collisions.map((c, i) => (
                <div key={i}>⚠️ <strong>"{c.titleA}"</strong> and <strong>"{c.titleB}"</strong> overlap.</div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Form — always on top (mobile-first flow) */}
      {isFormOpen && (
        <div className="glass-card" style={{ border: '1px solid var(--accent-purple)' }}>
          <h3 style={{ fontSize: '0.98rem', marginBottom: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Clock size={14} color="var(--accent-purple)" />
            {editingId ? 'Edit Block' : 'Schedule New Block'}
          </h3>

          <form onSubmit={handleFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.2rem', fontWeight: '500' }}>Task Title *</label>
              <input 
                type="text" required
                placeholder="e.g. Code Review or Standup"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                style={{ fontSize: '0.85rem' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.2rem', fontWeight: '500' }}>Start Time</label>
                <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} style={{ fontSize: '0.85rem' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.2rem', fontWeight: '500' }}>End Time</label>
                <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} style={{ fontSize: '0.85rem' }} />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.2rem', fontWeight: '500' }}>Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} style={{ fontSize: '0.85rem' }}>
                <option value="work">Office / Work</option>
                <option value="deep-work">💻 Deep Coding</option>
                <option value="learning">📚 Learning / Leetcode</option>
                <option value="health">💪 Health / Workout</option>
                <option value="personal">🏠 Side Project / Personal</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.2rem', fontWeight: '500' }}>Notes</label>
              <textarea 
                rows="2" 
                placeholder="Describe goal milestones..." 
                value={notes} 
                onChange={(e) => setNotes(e.target.value)} 
                style={{ resize: 'vertical', fontSize: '0.85rem' }}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center' }}>
              <label className="custom-checkbox-container" style={{ fontSize: '0.8rem' }}>
                <input 
                  type="checkbox" 
                  checked={recurring} 
                  onChange={(e) => setRecurring(e.target.checked)} 
                />
                <span className="checkmark" style={{ width: '16px', height: '16px' }}></span>
                Recurring daily
              </label>
            </div>

            <div style={{ display: 'flex', gap: '0.6rem' }}>
              <button type="submit" className="btn btn-primary" style={{ flex: 1, fontSize: '0.83rem' }}>
                {editingId ? 'Save Changes' : 'Schedule Block'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => { setIsFormOpen(false); setEditingId(null); }} style={{ fontSize: '0.83rem' }}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Task List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {tasks.map((task) => {
          const hasConflict = hasCollision(task.id);
          return (
            <div 
              key={task.id} 
              className="glass-card"
              style={{
                padding: '0.9rem',
                borderLeft: `4px solid ${hasConflict ? 'var(--color-health)' : `var(--color-${task.category})`}`,
                background: task.completed ? 'rgba(24, 24, 27, 0.4)' : 'var(--bg-card)',
                boxShadow: hasConflict ? '0 0 10px rgba(239, 68, 68, 0.12)' : 'none',
              }}
            >
              {/* Top row: checkbox + info + actions */}
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                {/* Checkbox */}
                <label className="custom-checkbox-container" style={{ paddingLeft: '24px', flexShrink: 0, marginTop: '2px' }}>
                  <input 
                    type="checkbox" 
                    checked={task.completed} 
                    onChange={() => toggleTaskCompleted(task.id)}
                  />
                  <span className="checkmark"></span>
                </label>

                {/* Task Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.2rem' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                      <Clock size={10} /> {task.startTime} – {task.endTime}
                    </span>
                    <span className={`badge badge-${task.category}`} style={{ fontSize: '0.58rem', padding: '0.1rem 0.3rem' }}>
                      {task.category}
                    </span>
                    {task.recurring && (
                      <span style={{ fontSize: '0.58rem', color: 'var(--text-muted)', border: '1px solid var(--border-color)', padding: '0.1rem 0.3rem', borderRadius: '4px' }}>🔁 recurring</span>
                    )}
                    {hasConflict && (
                      <span style={{ fontSize: '0.62rem', color: 'var(--color-health)', display: 'inline-flex', alignItems: 'center', gap: '0.1rem', fontWeight: '600' }}>
                        <AlertTriangle size={9} /> Collision
                      </span>
                    )}
                  </div>
                  <h3 style={{ 
                    fontSize: '0.92rem', 
                    fontWeight: '600',
                    color: task.completed ? 'var(--text-muted)' : 'var(--text-primary)',
                    textDecoration: task.completed ? 'line-through' : 'none',
                    wordBreak: 'break-word'
                  }}>
                    {task.title}
                  </h3>
                  {task.notes && (
                    <p style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', marginTop: '0.2rem', fontStyle: 'italic', wordBreak: 'break-word' }}>
                      "{task.notes}"
                    </p>
                  )}
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', flexShrink: 0 }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <button className="btn btn-secondary" onClick={() => shiftTaskTime(task.id, 'up')} title="Shift 15m Earlier" style={{ padding: '3px 5px', fontSize: '8px', lineHeight: 1 }}>▲</button>
                    <button className="btn btn-secondary" onClick={() => shiftTaskTime(task.id, 'down')} title="Shift 15m Later" style={{ padding: '3px 5px', fontSize: '8px', lineHeight: 1 }}>▼</button>
                  </div>
                  <button className="btn btn-secondary" onClick={() => handleEditClick(task)} title="Edit" style={{ padding: '0.35rem' }}>
                    <Edit2 size={12} />
                  </button>
                  <button className="btn btn-secondary" onClick={() => deleteTask(task.id)} title="Delete" style={{ padding: '0.35rem', color: 'var(--color-health)' }}>
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {tasks.length === 0 && !isFormOpen && (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '3.5rem 1rem', border: '2px dashed var(--border-color)', borderRadius: 'var(--border-radius-lg)', background: 'var(--bg-secondary)' }}>
            <Calendar size={40} style={{ marginBottom: '0.8rem', color: 'var(--zinc-700)' }} />
            <h3>Your schedule is empty</h3>
            <p style={{ fontSize: '0.83rem', marginTop: '0.4rem' }}>Plan your deep coding sessions, standups, or workouts!</p>
            <button className="btn btn-primary" onClick={handleOpenAddForm} style={{ marginTop: '0.9rem', fontSize: '0.82rem' }}>
              Create First Block
            </button>
          </div>
        )}
      </div>

    </div>
  );
}
