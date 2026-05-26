import { useEffect, useState } from 'react';
import { BreakHistoryItem } from '../types';

const LOCAL_STORAGE_KEY = 'edu_break_timer_history_local';

export function useBreakHistory() {
  const [history, setHistory] = useState<BreakHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  // 로컬스토리지에서 기록 불러오기
  useEffect(() => {
    try {
      const localData = localStorage.getItem(LOCAL_STORAGE_KEY);
      setHistory(localData ? JSON.parse(localData) : []);
    } catch (e) {
      console.error('Failed to parse local break history', e);
      setHistory([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // 새로운 휴식 로그 등록
  const addBreakLog = async (logData: {
    duration: number;
    note: string;
    theme: string;
    completed: boolean;
  }) => {
    const newId = String(Date.now());
    const isoString = new Date().toISOString();

    const newLocalItem: BreakHistoryItem = {
      id: newId,
      userId: 'guest',
      duration: logData.duration,
      note: logData.note,
      theme: logData.theme,
      completed: logData.completed,
      createdAt: isoString,
    };

    const updatedLocal = [newLocalItem, ...history];
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updatedLocal));
    setHistory(updatedLocal);
  };

  // 기록 삭제
  const deleteBreakLog = async (id: string) => {
    const updatedLocal = history.filter(item => item.id !== id);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updatedLocal));
    setHistory(updatedLocal);
  };

  return {
    currentUser: null,
    history,
    loading,
    authLoading: false,
    addBreakLog,
    deleteBreakLog,
  };
}
