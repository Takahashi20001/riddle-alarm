import { useState, useEffect, useRef } from 'react';
import { AlarmList } from './components/AlarmList';
import { AlarmEditModal } from './components/AlarmEditModal';
import { RiddleScreen } from './components/RiddleScreen';
import { alarmAudio } from './utils/audio';
import type { Alarm, Riddle } from './types';
import allRiddles from './data/riddles.json';
import './index.css';

function App() {
  const [alarms, setAlarms] = useState<Alarm[]>(() => {
    const saved = localStorage.getItem('alarms');
    if (saved) {
      try { 
        const parsed = JSON.parse(saved); 
        if (Array.isArray(parsed)) return parsed;
      } catch (e) {}
    }
    return [];
  });

  const [activeRiddle, setActiveRiddle] = useState<Riddle | null>(null);
  const [editingAlarm, setEditingAlarm] = useState<Alarm | undefined | null>(null);

  // Prevent double triggers within the same minute
  const lastTriggered = useRef<Record<string, number>>({});

  // Unlock AudioContext on first user interaction
  useEffect(() => {
    const unlockAudio = () => {
      alarmAudio.preload();
      window.removeEventListener('click', unlockAudio);
      window.removeEventListener('touchstart', unlockAudio);
    };
    window.addEventListener('click', unlockAudio);
    window.addEventListener('touchstart', unlockAudio);
    return () => {
      window.removeEventListener('click', unlockAudio);
      window.removeEventListener('touchstart', unlockAudio);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem('alarms', JSON.stringify(alarms));
  }, [alarms]);

  // Main tick loop
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const timeStr = `${hours}:${minutes}`;
      const day = now.getDay();

      alarms.forEach(alarm => {
        if (!alarm.isActive) return;
        
        // Match day if recurring
        if (alarm.days.length > 0 && !alarm.days.includes(day)) return;

        // Match time
        if (alarm.time === timeStr) {
          // Check if already triggered today at this minute
          const triggerKey = `${alarm.id}-${timeStr}`;
          if (now.getTime() - (lastTriggered.current[triggerKey] || 0) > 60000) {
            lastTriggered.current[triggerKey] = now.getTime();
            triggerAlarm(alarm);
          }
        }
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [alarms]);

  const triggerAlarm = (alarm: Alarm) => {
    // Select random riddle
    const idx = Math.floor(Math.random() * allRiddles.length);
    setActiveRiddle(allRiddles[idx]);
    
    // Play sound loop
    alarmAudio.start(alarm.sound || 'classic');

    // If alarm is single-use, disable it
    if (alarm.days.length === 0) {
      setAlarms(prev => prev.map(a => a.id === alarm.id ? { ...a, isActive: false } : a));
    }
  };

  const handleSolve = () => {
    setActiveRiddle(null);
    alarmAudio.stop();
  };

  const toggleAlarm = (id: string, isActive: boolean) => {
    setAlarms(prev => prev.map(a => a.id === id ? { ...a, isActive } : a));
  };

  const deleteAlarm = (id: string) => {
    setAlarms(prev => prev.filter(a => a.id !== id));
  };

  const saveAlarm = (alarm: Alarm) => {
    setAlarms(prev => {
      const exists = prev.find(a => a.id === alarm.id);
      if (exists) return prev.map(a => a.id === alarm.id ? alarm : a);
      return [...prev, alarm];
    });
    setEditingAlarm(null);
  };

  return (
    <>
      <AlarmList 
        alarms={alarms} 
        onToggle={toggleAlarm} 
        onDelete={deleteAlarm}
        onAdd={() => setEditingAlarm(undefined)}
        onEdit={(alarm) => setEditingAlarm(alarm)}
      />

      {editingAlarm !== null && (
        <AlarmEditModal
          alarm={editingAlarm || undefined}
          onClose={() => setEditingAlarm(null)}
          onSave={saveAlarm}
        />
      )}

      {activeRiddle && (
        <RiddleScreen
          riddle={activeRiddle}
          onSolve={handleSolve}
        />
      )}
    </>
  );
}

export default App;
