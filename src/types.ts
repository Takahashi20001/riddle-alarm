export interface Alarm {
  id: string;
  time: string; // "HH:mm" format
  isActive: boolean;
  sound: string; 
  days: number[]; // 0-6 (Sun-Sat), empty = once
  label?: string;
}

export interface Riddle {
  id: number;
  question: string;
  options: string[];
  answerIndex: number;
}
