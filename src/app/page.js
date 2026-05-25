'use client';

import React, { useState } from 'react';
import { usePlanner } from '@/context/PlannerContext';
import Dashboard from '@/components/Dashboard';
import Timetable from '@/components/Timetable';
import Habits from '@/components/Habits';
import FocusMode from '@/components/FocusMode';

// Lucide React Icons
import { LayoutDashboard, Calendar, Zap, Hourglass } from 'lucide-react';

export default function Home() {
  const { isHydrated } = usePlanner();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isFocusOpen, setIsFocusOpen] = useState(false);

  // Hydration fallback
  if (!isHydrated) {
    return (
      <div style={{
        display: 'flex',
        minHeight: '100vh',
        backgroundColor: '#09090b',
        color: '#f4f4f5',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        fontFamily: 'sans-serif',
        gap: '1rem'
      }}>
        <div style={{
          width: '40px',
          height: '40px',
          border: '3px solid #27272a',
          borderTopColor: '#8b5cf6',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }}></div>
        <span style={{ fontSize: '0.9rem', color: '#a1a1aa', fontFamily: 'monospace' }}>hydrating devflow context...</span>
        
        <style dangerouslySetInnerHTML={{ __html: `
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}} />
      </div>
    );
  }

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'timetable', label: 'Timetable', icon: Calendar },
    { id: 'habits', label: 'Habits', icon: Zap },
  ];

  // Sidebar content (used for both desktop sidebar and mobile drawer)
  const SidebarContent = () => (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '1.5rem', gap: '2rem' }}>
      
      {/* Brand Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
        <div style={{ width: '28px', height: '28px', borderRadius: '6px', background: 'linear-gradient(135deg, var(--accent-purple), var(--accent-cyan))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '0.9rem', color: 'white', boxShadow: '0 0 10px rgba(139, 92, 246, 0.4)' }}>
          D
        </div>
        <div>
          <h2 style={{ fontSize: '1.1rem', fontWeight: '700', letterSpacing: '-0.02em' }}>DevFlow</h2>
          <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', fontFamily: 'var(--font-mono)' }}>coder planner</span>
        </div>
      </div>

      {/* Navigation tabs */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', flex: 1 }}>
        {navItems.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`btn ${activeTab === id ? 'btn-primary' : 'btn-secondary'}`}
            style={{
              justifyContent: 'flex-start',
              width: '100%',
              gap: '0.8rem',
              background: activeTab === id ? 'var(--accent-purple)' : 'transparent',
              border: 'none',
              color: activeTab === id ? 'white' : 'var(--text-secondary)'
            }}
          >
            <Icon size={18} />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Focus Mode CTA */}
      <div>
        <button
          onClick={() => setIsFocusOpen(true)}
          className="btn btn-primary"
          style={{ width: '100%', gap: '0.6rem', boxShadow: 'var(--shadow-glow)', animation: 'pulseGlow 2.5s infinite' }}
        >
          <Hourglass size={16} /> Enter Focus Mode
        </button>
      </div>

    </div>
  );

  return (
    <div className="app-container">
      
      {/* 1. Desktop Navigation Sidebar */}
      <aside style={{
        width: '240px',
        borderRight: '1px solid var(--border-color)',
        backgroundColor: '#0a0a0c',
        height: '100vh',
        position: 'sticky',
        top: 0,
        flexShrink: 0
      }} className="desktop-sidebar-visible">
        <SidebarContent />
      </aside>

      {/* 2. Mobile Top Header */}
      <header style={{
        display: 'none',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '0.85rem 1rem',
        borderBottom: '1px solid var(--border-color)',
        backgroundColor: '#0a0a0c',
        width: '100%',
        position: 'sticky',
        top: 0,
        zIndex: 100
      }} className="mobile-header-visible">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{ width: '24px', height: '24px', borderRadius: '4px', background: 'linear-gradient(135deg, var(--accent-purple), var(--accent-cyan))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '0.8rem', color: 'white' }}>
            D
          </div>
          <span style={{ fontSize: '1rem', fontWeight: '700' }}>DevFlow</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <button
            onClick={() => setIsFocusOpen(true)}
            className="btn btn-primary"
            style={{ padding: '0.4rem 0.75rem', fontSize: '0.78rem', gap: '0.3rem' }}
          >
            <Hourglass size={14} /> Focus
          </button>
        </div>
      </header>



      {/* 3. Main Content area + bottom mobile nav wrapper */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        <main className="main-content">
          {activeTab === 'dashboard' && <Dashboard setActiveTab={setActiveTab} />}
          {activeTab === 'timetable' && <Timetable />}
          {activeTab === 'habits' && <Habits />}
        </main>

        {/* 4. Mobile Bottom Tab Bar */}
        <nav className="mobile-bottom-nav">
          {navItems.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`mobile-nav-btn ${activeTab === id ? 'active' : ''}`}
            >
              <Icon size={20} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* 5. Immersive Focus Mode Fullscreen Modal */}
      {isFocusOpen && (
        <FocusMode onClose={() => setIsFocusOpen(false)} />
      )}

      {/* Global responsive CSS */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media (max-width: 768px) {
          .app-container {
            flex-direction: column !important;
          }
          .desktop-sidebar-visible {
            display: none !important;
          }
          .mobile-header-visible {
            display: flex !important;
          }
        }
        @media (min-width: 769px) {
          .mobile-bottom-nav {
            display: none !important;
          }
        }
      `}} />

    </div>
  );
}
