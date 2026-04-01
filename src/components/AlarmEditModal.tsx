import React, { useState } from 'react';
import { X, Save } from 'lucide-react';
import type { Alarm } from '../types';

interface Props {
  alarm?: Alarm; // If provided, edit mode
  onClose: () => void;
  onSave: (alarm: Alarm) => void;
}

const DAYS = ['日', '月', '火', '水', '木', '金', '土'];

export const AlarmEditModal: React.FC<Props> = ({ alarm, onClose, onSave }) => {
  const [time, setTime] = useState(alarm?.time || '07:00');
  const [days, setDays] = useState<number[]>(alarm?.days || []);
  const [sound, setSound] = useState<string>(alarm?.sound || 'classic');

  const toggleDay = (index: number) => {
    setDays(prev => 
      prev.includes(index) ? prev.filter(d => d !== index) : [...prev, index].sort((a,b)=>a-b)
    );
  };

  const handleSave = () => {
    onSave({
      id: alarm?.id || Date.now().toString(),
      time,
      days,
      isActive: true, // newly saved alarms are active
      sound
    });
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(0,0,0,0.6)',
      backdropFilter: 'blur(8px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 100,
      padding: '24px'
    }}>
      <div className="glass-panel animate-fade-in" style={{
        width: '100%',
        maxWidth: '400px',
        background: 'var(--bg-dark)', // slightly less transparent for modal focus
        padding: '32px 24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '32px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0 }}>{alarm ? 'アラームを編集' : '新しいアラーム'}</h2>
          <button className="btn-icon" onClick={onClose} style={{ width: 40, height: 40 }}>
            <X size={20} />
          </button>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <input 
            type="time" 
            value={time}
            onChange={(e) => setTime(e.target.value)}
            style={{
              fontSize: '4.5rem',
              fontWeight: '700',
              background: 'transparent',
              border: 'none',
              color: 'var(--text-main)',
              outline: 'none',
              fontFamily: 'Outfit',
              width: '100%',
              textAlign: 'center'
            }}
          />
        </div>

        <div>
          <p style={{ color: 'var(--text-muted)', marginBottom: '12px', fontSize: '0.9rem' }}>繰り返す曜日（選択なしで1回のみ）</p>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            {DAYS.map((d, i) => (
              <button
                key={i}
                onClick={() => toggleDay(i)}
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  border: '1px solid var(--border-light)',
                  background: days.includes(i) ? 'var(--accent-primary)' : 'var(--bg-card)',
                  color: days.includes(i) ? '#fff' : 'var(--text-main)',
                  cursor: 'pointer',
                  fontWeight: 600,
                  transition: 'all 0.2s',
                  boxShadow: days.includes(i) ? 'var(--shadow-neon)' : 'none'
                }}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p style={{ color: 'var(--text-muted)', marginBottom: '12px', fontSize: '0.9rem' }}>サウンド</p>
          <select 
            value={sound}
            onChange={(e) => setSound(e.target.value)}
            style={{
              width: '100%',
              padding: '12px 16px',
              background: 'var(--bg-card)',
              color: 'var(--text-main)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-sm)',
              outline: 'none',
              fontSize: '1rem',
              fontFamily: 'Outfit',
              cursor: 'pointer'
            }}
          >
            <option value="classic">クラシック (Classic)</option>
            <option value="gentle">ジェントル (Gentle)</option>
            <option value="urgent">アージェント (Urgent)</option>
            <option value="power">パワーサイレン (Power)</option>
          </select>
        </div>

        <button className="btn-primary" onClick={handleSave} style={{ width: '100%', marginTop: '16px' }}>
          <Save size={20} />
          保存する
        </button>
      </div>
    </div>
  );
};
