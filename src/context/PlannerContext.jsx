'use client';

import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { calculateHabitStreaks as calculateStreaks, calculateDailyStreak as calculateDailyStreakUtil } from '@/lib/streakUtils';

const PlannerContext = createContext();

// Utility to get YYYY-MM-DD date string
export const getTodayString = (offsetDays = 0) => {
  const d = new Date();
  if (offsetDays !== 0) {
    d.setDate(d.getDate() + offsetDays);
  }
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};



// Generate Seed Logs - Start Fresh Today with No Fake History
const generateSeedLogs = () => {
  // Initialize with today's empty log to start streak at 0
  return {
    [getTodayString()]: {
      score: 0,
      habits: {},
      tasksCompleted: 0,
      tasksTotal: 0
    }
  };
};



export const PlannerProvider = ({ children }) => {
  const [isHydrated, setIsHydrated] = useState(false);
  const [tasks, setTasks] = useState([]);
  const [habits, setHabits] = useState([]);
  const [logs, setLogs] = useState({});
  const [reflections, setReflections] = useState({});
  const [focusSessions, setFocusSessions] = useState([]);

  // 1. Initial Hydration from LocalStorage
  useEffect(() => {
    try {
      const storedTasks = localStorage.getItem('engineer_tasks');
      const storedHabits = localStorage.getItem('engineer_habits');
      const storedLogs = localStorage.getItem('engineer_logs');
      const storedReflections = localStorage.getItem('engineer_reflections');
      const storedFocus = localStorage.getItem('engineer_focus_sessions');

      if (storedTasks) setTasks(JSON.parse(storedTasks));
      else setTasks([]);

      if (storedHabits) setHabits(JSON.parse(storedHabits));
      else setHabits([]);

      if (storedLogs) setLogs(JSON.parse(storedLogs));
      else setLogs(generateSeedLogs());

      if (storedReflections) setReflections(JSON.parse(storedReflections));
      else setReflections({});

      if (storedFocus) setFocusSessions(JSON.parse(storedFocus));
      else setFocusSessions([]);
    } catch (e) {
      console.error('Failed to load local storage state:', e);
    } finally {
      setIsHydrated(true);
    }
  }, []);

  // 2. State Sync back to LocalStorage
  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem('engineer_tasks', JSON.stringify(tasks));
      localStorage.setItem('engineer_habits', JSON.stringify(habits));
      localStorage.setItem('engineer_logs', JSON.stringify(logs));
      localStorage.setItem('engineer_reflections', JSON.stringify(reflections));
      localStorage.setItem('engineer_focus_sessions', JSON.stringify(focusSessions));
    } catch (e) {
      console.error('Failed to write local storage state:', e);
    }
  }, [tasks, habits, logs, reflections, focusSessions, isHydrated]);

  // -- Task Handlers --
  const addTask = (task) => {
    const newTask = {
      id: `t-${Date.now()}`,
      title: task.title || 'Untitled Time Block',
      startTime: task.startTime || '09:00',
      endTime: task.endTime || '10:00',
      category: task.category || 'work',
      completed: false,
      notes: task.notes || '',
      recurring: task.recurring || false
    };
    setTasks((prev) => [...prev, newTask].sort((a, b) => a.startTime.localeCompare(b.startTime)));
  };

  const updateTask = (id, updatedFields) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...updatedFields } : t))
        .sort((a, b) => a.startTime.localeCompare(b.startTime))
    );
  };

  const toggleTaskCompleted = (id) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const deleteTask = (id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  // -- Habit Handlers --
  const addHabit = (habit) => {
    const newHabit = {
      id: `h-${Date.now()}`,
      name: habit.name || 'New Goal',
      type: habit.type || 'boolean',
      target: habit.type === 'numeric' ? Number(habit.target) || 1 : 1
    };
    setHabits((prev) => [...prev, newHabit]);
  };

  const updateHabitProgress = (id, value) => {
    // Save progress in logs for today
    const todayStr = getTodayString();
    setLogs((prev) => {
      const todayLogs = prev[todayStr] || { habits: {} };
      return {
        ...prev,
        [todayStr]: {
          ...todayLogs,
          habits: {
            ...todayLogs.habits,
            [id]: value
          }
        }
      };
    });
  };

  const deleteHabit = (id) => {
    setHabits((prev) => prev.filter((h) => h.id !== id));
    // Remove from logs
    setLogs((prev) => {
      const updated = { ...prev };
      Object.keys(updated).forEach((date) => {
        if (updated[date].habits) {
          delete updated[date].habits[id];
        }
      });
      return updated;
    });
  };

  // -- Focus Session Handlers --
  const logFocusSession = (minutes, taskId) => {
    const todayStr = getTodayString();
    const newSession = {
      id: `f-${Date.now()}`,
      date: todayStr,
      durationMinutes: minutes,
      taskId: taskId || null
    };

    setFocusSessions((prev) => [...prev, newSession]);

    // Also update numeric deep work habit value if present
    const deepWorkHabit = habits.find(
      (h) => h.name.toLowerCase().includes('deep work') || h.name.toLowerCase().includes('coding')
    );
    if (deepWorkHabit && deepWorkHabit.type === 'numeric') {
      const additionalHours = parseFloat((minutes / 60).toFixed(1));
      const todayLogs = logs[todayStr] || { habits: {} };
      const currentVal = todayLogs.habits?.[deepWorkHabit.id] || 0;
      updateHabitProgress(deepWorkHabit.id, currentVal + additionalHours);
    }
  };

  // -- Reflection Handlers --
  const saveReflection = (reflection) => {
    const todayStr = getTodayString();
    setReflections((prev) => ({
      ...prev,
      [todayStr]: {
        date: todayStr,
        ...reflection
      }
    }));
  };

  // 3. Dynamic Streak Computers (100% dynamic - NO hardcoding!)
  // Using centralized utility functions
  const calculateHabitStreaks = (habitId, type, target) => {
    return calculateStreaks(logs, habitId, type, target);
  };

  // Map habits dynamically to calculate their streaks on-the-fly
  const habitsWithStreaks = useMemo(() => {
    return habits.map(h => {
      const stats = calculateHabitStreaks(h.id, h.type, h.target || 1);
      return {
        ...h,
        ...stats
      };
    });
  }, [habits, logs]);

  // Unified dynamic consistency streak: consecutive days with score >= 50%
  const dailyStreak = useMemo(() => {
    return calculateDailyStreakUtil(logs, 50); // 50% threshold
  }, [logs]);

  // Computed Metrics (Memoized Stats)
  const stats = useMemo(() => {
    const todayStr = getTodayString();
    const todayLog = logs[todayStr] || { habits: {} };

    // -- Tasks --
    const tasksTotal = tasks.length;
    const tasksCompleted = tasks.filter((t) => t.completed).length;
    const taskRatio = tasksTotal > 0 ? tasksCompleted / tasksTotal : 1.0;

    // -- Habits --
    let habitsTotal = habits.length;
    let habitsCompleted = 0;

    habits.forEach((h) => {
      const val = todayLog.habits?.[h.id];
      if (h.type === 'boolean') {
        if (val === true) habitsCompleted++;
      } else {
        if (Number(val) >= h.target) habitsCompleted++;
      }
    });
    const habitRatio = habitsTotal > 0 ? habitsCompleted / habitsTotal : 1.0;

    // -- Deep Work Focus --
    const todayFocusMinutes = focusSessions
      .filter((s) => s.date === todayStr)
      .reduce((sum, s) => sum + s.durationMinutes, 0);
    const deepWorkHours = parseFloat((todayFocusMinutes / 60).toFixed(1));
    const deepWorkTarget = 4;
    const deepWorkRatio = Math.min(1.0, deepWorkHours / deepWorkTarget);

    // -- Unified Focus Score Calculation --
    let focusScore = 0;
    if (tasksTotal > 0 || habitsTotal > 0 || todayFocusMinutes > 0) {
      const taskWeight = tasksTotal > 0 ? 0.5 : 0;
      const habitWeight = habitsTotal > 0 ? 0.3 : 0;
      const focusWeight = todayFocusMinutes > 0 ? 0.2 : 0;
      const totalWeight = taskWeight + habitWeight + focusWeight;

      const normTask = tasksTotal > 0 ? taskRatio : 1;
      const normHabit = habitsTotal > 0 ? habitRatio : 1;
      const normFocus = todayFocusMinutes > 0 ? deepWorkRatio : 1;

      if (totalWeight > 0) {
        focusScore = Math.round(
          ((normTask * taskWeight + normHabit * habitWeight + normFocus * focusWeight) / totalWeight) * 100
        );
      }
    }

    // Save dynamic focus score in log database
    if (isHydrated && todayLog.score !== focusScore) {
      setLogs((prev) => ({
        ...prev,
        [todayStr]: {
          ...prev[todayStr],
          score: focusScore,
          tasksCompleted,
          tasksTotal
        }
      }));
    }

    // Active scheduled block
    let currentTaskBlock = null;
    if (isHydrated) {
      const now = new Date();
      const currentHours = String(now.getHours()).padStart(2, '0');
      const currentMinutes = String(now.getMinutes()).padStart(2, '0');
      const timeStr = `${currentHours}:${currentMinutes}`;
      
      currentTaskBlock = tasks.find(
        (t) => t.startTime <= timeStr && t.endTime >= timeStr
      ) || null;
    }

    return {
      focusScore,
      tasksCompleted,
      tasksTotal,
      habitsCompleted,
      habitsTotal,
      deepWorkHours,
      currentTaskBlock
    };
  }, [tasks, habits, logs, focusSessions, isHydrated]);

  return (
    <PlannerContext.Provider
      value={{
        isHydrated,
        tasks,
        habits: habitsWithStreaks, // Returns habits with dynamically calculated streaks!
        logs,
        reflections,
        focusSessions,
        stats,
        dailyStreak,
        addTask,
        updateTask,
        toggleTaskCompleted,
        deleteTask,
        addHabit,
        updateHabitProgress,
        deleteHabit,
        logFocusSession,
        saveReflection
      }}
    >
      {children}
    </PlannerContext.Provider>
  );
};

export const usePlanner = () => {
  const context = useContext(PlannerContext);
  if (!context) {
    throw new Error('usePlanner must be used within a PlannerProvider');
  }
  return context;
};
