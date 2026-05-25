'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { usePlanner } from '@/context/PlannerContext';
import { Play, Pause, RotateCcw, Volume2, VolumeX, EyeOff, Eye, ArrowLeft, Check } from 'lucide-react';

export default function FocusMode({ onClose }) {
  const { isHydrated, tasks, logFocusSession } = usePlanner();

  const [selectedTaskId, setSelectedTaskId] = useState('');
  const [timerMinutes, setTimerMinutes] = useState(25);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [hideDetails, setHideDetails] = useState(false);
  const [isSoundOn, setIsSoundOn] = useState(false);

  const audioCtxRef = useRef(null);
  const noiseSourceRef = useRef(null);
  const intervalRef = useRef(null);

  const activeTask = useMemo(() => tasks.find(t => t.id === selectedTaskId) || null, [tasks, selectedTaskId]);

  // Timer countdown
  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(intervalRef.current);
            setIsRunning(false);
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [isRunning, isBreak, selectedTaskId, timerMinutes]);

  // Brown noise synth
  const startBrownNoiseSynth = () => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();
      const bufferSize = 2 * ctx.sampleRate;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + (0.02 * white)) / 1.02;
        lastOut = output[i];
        output[i] *= 3.5;
      }
      const source = ctx.createBufferSource();
      source.buffer = noiseBuffer;
      source.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 400;
      const gain = ctx.createGain();
      gain.gain.value = 0.15;
      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start(0);
      noiseSourceRef.current = source;
      setIsSoundOn(true);
    } catch (e) {
      console.error('Brown noise synthesis failed:', e);
    }
  };

  const stopBrownNoiseSynth = () => {
    if (noiseSourceRef.current) {
      try { noiseSourceRef.current.stop(); noiseSourceRef.current.disconnect(); } catch (e) {}
      noiseSourceRef.current = null;
    }
    setIsSoundOn(false);
  };

  const toggleSound = () => { isSoundOn ? stopBrownNoiseSynth() : startBrownNoiseSynth(); };

  const playCompletionChime = () => {
    try {
      const ctx = audioCtxRef.current || new (window.AudioContext || window.webkitAudioContext)();
      const osc1 = ctx.createOscillator(), osc2 = ctx.createOscillator(), gainNode = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(523.25, ctx.currentTime);
      osc1.frequency.exponentialRampToValueAtTime(783.99, ctx.currentTime + 0.3);
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(659.25, ctx.currentTime);
      gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);
      osc1.connect(gainNode); osc2.connect(gainNode); gainNode.connect(ctx.destination);
      osc1.start(); osc2.start();
      osc1.stop(ctx.currentTime + 1.2); osc2.stop(ctx.currentTime + 1.2);
    } catch (e) {}
  };

  const handleTimerComplete = () => {
    playCompletionChime();
    if (!isBreak) {
      logFocusSession(timerMinutes, selectedTaskId || null);
      alert(`🎯 Focus session complete! Logged ${timerMinutes} minutes of Deep Work.`);
      setIsBreak(true);
      setTimeLeft(5 * 60);
    } else {
      alert(`☕ Break over! Time to get back to deep coding.`);
      setIsBreak(false);
      setTimeLeft(timerMinutes * 60);
    }
  };

  const handleStartPause = () => {
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') audioCtxRef.current.resume();
    setIsRunning(!isRunning);
  };

  const handleReset = () => { setIsRunning(false); setTimeLeft((isBreak ? 5 : timerMinutes) * 60); };

  const setTimerPreset = (mins) => { setIsRunning(false); setIsBreak(false); setTimerMinutes(mins); setTimeLeft(mins * 60); };

  useEffect(() => {
    return () => { if (noiseSourceRef.current) { try { noiseSourceRef.current.stop(); } catch (e) {} } };
  }, []);

  const formattedTime = useMemo(() => {
    const mins = Math.floor(timeLeft / 60);
    const secs = timeLeft % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }, [timeLeft]);

  // Responsive dial size: use CSS custom property driven by viewport
  const dialSize = 260;
  const circleRadius = 108;
  const circumference = 2 * Math.PI * circleRadius;
  const currentTotal = (isBreak ? 5 : timerMinutes) * 60;
  const strokeDashoffset = useMemo(() => {
    return circumference - (timeLeft / currentTotal) * circumference;
  }, [timeLeft, currentTotal, circumference]);

  return (
    <div style={{
      position: 'fixed',
      top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: '#050507',
      zIndex: 1000,
      display: 'flex',
      flexDirection: 'column',
      overflowY: 'auto',
    }}>
      {/* Header toolbar */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        padding: '1rem 1.25rem',
        borderBottom: '1px solid var(--zinc-900)',
        flexShrink: 0
      }}>
        <button 
          className="btn btn-secondary" 
          onClick={() => { stopBrownNoiseSynth(); onClose(); }}
          style={{ gap: '0.4rem', border: 'none', background: 'transparent', fontSize: '0.85rem' }}
        >
          <ArrowLeft size={15} /> Exit Focus
        </button>

        <div style={{ display: 'flex', gap: '0.6rem' }}>
          <button 
            className={`btn ${isSoundOn ? 'btn-primary' : 'btn-secondary'}`} 
            onClick={toggleSound}
            title={isSoundOn ? 'Mute Focus Sound' : 'Play Focus Sound'}
            style={{ animation: isSoundOn ? 'pulseGlow 2s infinite' : 'none', fontSize: '0.78rem', padding: '0.4rem 0.75rem' }}
          >
            {isSoundOn ? <Volume2 size={14} /> : <VolumeX size={14} />}
            <span className="focus-sound-label">Focus Sound</span>
          </button>
          
          <button 
            className="btn btn-secondary" 
            onClick={() => setHideDetails(!hideDetails)}
            title="Toggle distraction-free view"
            style={{ padding: '0.4rem 0.6rem' }}
          >
            {hideDetails ? <Eye size={14} /> : <EyeOff size={14} />}
          </button>
        </div>
      </div>

      {/* Main focus portal */}
      <div style={{ 
        flex: 1, 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center', 
        justifyContent: 'center', 
        gap: '2rem', 
        padding: '1.5rem 1rem',
        width: '100%',
        maxWidth: '600px',
        margin: '0 auto'
      }}>
        
        {/* Session label + task selector */}
        {!hideDetails && (
          <div style={{ textAlign: 'center', width: '100%', maxWidth: '400px' }}>
            <h2 style={{ fontSize: 'clamp(1rem, 3.5vw, 1.35rem)', fontWeight: '700', marginBottom: '0.5rem', color: isBreak ? 'var(--accent-emerald)' : 'var(--text-primary)' }}>
              {isBreak ? '☕ BREAK INTERVAL' : '💻 DEEP WORK SESSION'}
            </h2>
            
            {!isBreak && (
              <div style={{ marginTop: '0.6rem' }}>
                <select 
                  value={selectedTaskId} 
                  onChange={(e) => setSelectedTaskId(e.target.value)}
                  style={{ background: 'var(--bg-secondary)', border: '1px solid var(--zinc-800)', borderRadius: 'var(--border-radius-md)', padding: '0.5rem 0.8rem', width: '100%', fontSize: '0.83rem' }}
                >
                  <option value="">-- Lock onto a scheduled block --</option>
                  {tasks.filter(t => !t.completed).map(t => (
                    <option key={t.id} value={t.id}>[{t.startTime}] {t.title}</option>
                  ))}
                </select>
              </div>
            )}

            {activeTask && !isBreak && (
              <div style={{ marginTop: '0.9rem', padding: '0.7rem 1rem', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius-md)', textAlign: 'left' }}>
                <span className={`badge badge-${activeTask.category}`} style={{ fontSize: '0.58rem', marginBottom: '0.3rem', display: 'inline-block' }}>
                  {activeTask.category}
                </span>
                <div style={{ fontSize: '1rem', fontWeight: '600', fontFamily: 'var(--font-mono)', wordBreak: 'break-word' }}>{activeTask.title}</div>
              </div>
            )}
          </div>
        )}

        {/* Responsive Timer Dial */}
        <div style={{ 
          position: 'relative', 
          width: `min(${dialSize}px, 75vw)`, 
          height: `min(${dialSize}px, 75vw)`, 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center' 
        }}>
          <svg 
            viewBox={`0 0 ${dialSize} ${dialSize}`}
            style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', transform: 'rotate(-90deg)' }}
          >
            <circle 
              cx={dialSize / 2} cy={dialSize / 2} r={circleRadius}
              fill="transparent" stroke="#131317" strokeWidth="6"
            />
            <circle 
              cx={dialSize / 2} cy={dialSize / 2} r={circleRadius}
              fill="transparent"
              stroke={isBreak ? 'var(--accent-emerald)' : 'var(--accent-purple)'}
              strokeWidth="6"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              style={{ 
                transition: isRunning ? 'stroke-dashoffset 1s linear' : 'stroke-dashoffset 0.3s ease',
                filter: isBreak ? 'drop-shadow(0 0 5px rgba(16, 185, 129, 0.4))' : 'drop-shadow(0 0 5px rgba(139, 92, 246, 0.4))'
              }}
            />
          </svg>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 5 }}>
            <span style={{ fontSize: 'clamp(2.5rem, 10vw, 4.2rem)', fontWeight: '700', fontFamily: 'var(--font-mono)', letterSpacing: '-0.02em', color: 'var(--text-primary)', lineHeight: 1 }}>
              {formattedTime}
            </span>
            <span style={{ fontSize: 'clamp(0.65rem, 2vw, 0.8rem)', textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.12em', marginTop: '0.5rem', fontWeight: '600' }}>
              {isBreak ? 'Taking a break' : isRunning ? 'Focus active' : 'Paused'}
            </span>
          </div>
        </div>

        {/* Controls */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', alignItems: 'center' }}>
          <button 
            className="btn btn-secondary" 
            onClick={handleReset}
            style={{ borderRadius: '50%', width: '48px', height: '48px', padding: 0 }}
            title="Reset timer"
          >
            <RotateCcw size={17} />
          </button>

          <button 
            className="btn" 
            onClick={handleStartPause}
            style={{ 
              borderRadius: '50%', 
              width: '64px', height: '64px', 
              padding: 0,
              backgroundColor: isRunning ? '#dc2626' : 'var(--accent-purple)',
              color: 'white',
              boxShadow: isRunning ? 'none' : '0 0 18px rgba(139, 92, 246, 0.35)'
            }}
            title={isRunning ? 'Pause' : 'Start Focus'}
          >
            {isRunning ? <Pause size={22} /> : <Play size={22} style={{ marginLeft: '3px' }} />}
          </button>

          {!isBreak && (
            <button 
              className="btn btn-secondary" 
              onClick={() => handleTimerComplete()}
              style={{ borderRadius: '50%', width: '48px', height: '48px', padding: 0 }}
              title="Mark complete and log"
            >
              <Check size={17} />
            </button>
          )}
        </div>

        {/* Preset Tags */}
        {!hideDetails && !isRunning && (
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            {[
              { mins: 15, label: '15m Sprint' },
              { mins: 25, label: '25m Pomodoro' },
              { mins: 45, label: '45m Deep' },
              { mins: 60, label: '60m Block' },
            ].map(({ mins, label }) => (
              <button 
                key={mins}
                className="btn btn-secondary"
                onClick={() => setTimerPreset(mins)}
                style={{ 
                  fontSize: '0.75rem', 
                  padding: '0.3rem 0.75rem',
                  border: timerMinutes === mins ? '1px solid var(--accent-purple)' : '1px solid var(--border-color)'
                }}
              >
                {label}
              </button>
            ))}
          </div>
        )}

      </div>

      {/* Responsive label hide on tiny screens */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media (max-width: 400px) {
          .focus-sound-label { display: none; }
        }
      `}} />
    </div>
  );
}
