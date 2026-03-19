import React from 'react';
import { Plus, Clock, Trash2 } from 'lucide-react';
import type { Alarm } from '../types';

interface Props {
  alarms: Alarm[];
  onToggle: (id: string, active: boolean) => void;
  onDelete: (id: string) => void;
  onEdit: (alarm: Alarm) => void;
  onAdd: () => void;
}

const DAYS = ['日', '月', '火', '水', '木', '金', '土'];

export const AlarmList: React.FC<Props> = ({ alarms, onToggle, onDelete, onEdit, onAdd }) => {
  return (
    <div style={{ flex: 1, padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h1 className="text-gradient" style={{ fontSize: '2.5rem', margin: 0 }}>Alarms</h1>
        <button className="btn-icon" onClick={onAdd}>
          <Plus size={24} />
        </button>
      </header>

      {alarms.length === 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, color: 'var(--text-muted)' }}>
          <Clock size={48} style={{ opacity: 0.5, marginBottom: '16px' }} />
          <p>アラームがありません。右上の＋ボタンから追加してください。</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {alarms.map(alarm => (
            <div key={alarm.id} className="glass-panel animate-fade-in" style={{ padding: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ cursor: 'pointer', flex: 1 }} onClick={() => onEdit(alarm)}>
                <div style={{ fontSize: '3rem', fontWeight: 600, color: alarm.isActive ? 'var(--text-main)' : 'var(--text-muted)', lineHeight: 1 }}>
                  {alarm.time}
                </div>
                <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                  {alarm.days.length === 0 ? (
                    <span style={{ fontSize: '0.85rem', color: 'var(--accent-secondary)' }}>1回のみ</span>
                  ) : (
                    DAYS.map((d, i) => (
                      <span key={i} style={{ 
                        fontSize: '0.85rem',
                        color: alarm.days.includes(i) ? 'var(--accent-primary)' : 'var(--text-muted)',
                        fontWeight: alarm.days.includes(i) ? 600 : 400
                      }}>
                        {d}
                      </span>
                    ))
                  )}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <button 
                  className="btn-icon" 
                  style={{ border: 'none', background: 'transparent', color: alarm.isActive ? 'var(--text-main)' : 'var(--text-muted)' }} 
                  onClick={(e) => { e.stopPropagation(); onDelete(alarm.id); }}
                >
                  <Trash2 size={20} />
                </button>
                <div 
                  className={`toggle-switch ${alarm.isActive ? 'active' : ''}`}
                  onClick={(e) => { e.stopPropagation(); onToggle(alarm.id, !alarm.isActive); }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
