import React, { useState, useEffect } from 'react';
import type { Riddle } from '../types';

interface Props {
  riddle: Riddle;
  onSolve: () => void;
}

export const RiddleScreen: React.FC<Props> = ({ riddle, onSolve }) => {
  const [lockedOut, setLockedOut] = useState(false);
  const [lockoutTimer, setLockoutTimer] = useState(0);

  useEffect(() => {
    let timer: number;
    if (lockedOut && lockoutTimer > 0) {
      timer = window.setTimeout(() => setLockoutTimer(prev => prev - 1), 1000);
    } else if (lockedOut && lockoutTimer === 0) {
      setLockedOut(false);
    }
    return () => clearTimeout(timer);
  }, [lockedOut, lockoutTimer]);

  const handleOptionClick = (index: number) => {
    if (lockedOut) return;

    if (index === riddle.answerIndex) {
      // Success! Stop alarm and return
      onSolve();
    } else {
      // Wrong. Initiate 10s lockout.
      setLockedOut(true);
      setLockoutTimer(10);
      
      // Flash screen red briefly
      document.body.style.backgroundColor = 'var(--accent-danger)';
      setTimeout(() => {
        document.body.style.backgroundColor = 'var(--bg-dark)';
      }, 300);
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0, left: 0, right: 0, bottom: 0,
      background: 'var(--bg-dark)',
      zIndex: 9999,
      display: 'flex',
      flexDirection: 'column',
      padding: '24px 16px',
      alignItems: 'center',
      animation: 'fadeIn 0.3s ease-out',
    }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', width: '100%', maxWidth: '600px' }}>
        <div style={{ textAlign: 'center', marginBottom: '48px', animation: 'scaleIn 0.5s ease-out' }}>
          <h2 className="text-gradient" style={{ fontSize: '2.5rem', marginBottom: '16px' }}>WAKE UP!</h2>
          <p style={{ fontSize: '1.25rem', color: 'var(--text-main)', lineHeight: 1.5, background: 'var(--bg-card)', padding: '24px', borderRadius: 'var(--radius-lg)' }}>
            {riddle.question}
          </p>
        </div>

        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px'
        }}>
          {riddle.options.map((opt, i) => (
            <button
              key={i}
              disabled={lockedOut}
              onClick={() => handleOptionClick(i)}
              style={{
                background: lockedOut ? 'rgba(255,255,255,0.05)' : 'var(--bg-card)',
                border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-sm)',
                padding: '16px',
                color: 'white',
                fontSize: '1.1rem',
                cursor: lockedOut ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s',
                opacity: lockedOut ? 0.5 : 1
              }}
              onMouseEnter={e => {
                if(!lockedOut) {
                   e.currentTarget.style.background = 'var(--bg-card-hover)';
                   e.currentTarget.style.transform = 'scale(1.02)';
                }
              }}
              onMouseLeave={e => {
                if(!lockedOut) {
                   e.currentTarget.style.background = 'var(--bg-card)';
                   e.currentTarget.style.transform = 'scale(1)';
                }
              }}
            >
              {opt}
            </button>
          ))}
        </div>

        {lockedOut && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.2)', // Danger
            color: 'var(--accent-danger)',
            padding: '24px',
            borderRadius: 'var(--radius-md)',
            marginTop: '32px',
            textAlign: 'center',
            border: '1px solid var(--accent-danger)',
            animation: 'fadeIn 0.2s'
          }}>
            <strong style={{ fontSize: '1.5rem', display: 'block', marginBottom: '8px' }}>不正解！</strong>
            <span>次の選択まで {lockoutTimer} 秒お待ちください...</span>
          </div>
        )}
      </div>
      <style>{`
        @keyframes scaleIn {
          from { transform: scale(0.9); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
};
