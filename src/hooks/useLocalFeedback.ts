import { useState, useEffect, useCallback } from 'react';

const LOCAL_STORAGE_KEY = 'kien_thuy_feedback_history_v1';
const COOLDOWN_HOURS = 3;
const COOLDOWN_MS = COOLDOWN_HOURS * 60 * 60 * 1000;

interface FeedbackHistoryMap {
  [staffId: number]: number;
}

export function useLocalFeedback() {
  const [history, setHistory] = useState<FeedbackHistoryMap>(() => {
    if (typeof window === 'undefined') return {};
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(history));
    } catch (e) {
      console.warn('Unable to save to localStorage:', e);
    }
  }, [history]);

  const hasEvaluatedRecently = useCallback(
    (staffId: number): boolean => {
      const lastTime = history[staffId];
      if (!lastTime) return false;

      const now = Date.now();
      return now - lastTime < COOLDOWN_MS;
    },
    [history]
  );

  const getRemainingCooldownTime = useCallback(
    (staffId: number): string => {
      const lastTime = history[staffId];
      if (!lastTime) return '';

      const now = Date.now();
      const diff = COOLDOWN_MS - (now - lastTime);
      if (diff <= 0) return '';

      const remainingMins = Math.ceil(diff / (1000 * 60));
      const hours = Math.floor(remainingMins / 60);
      const mins = remainingMins % 60;

      if (hours > 0) {
        return `${hours} giờ ${mins} phút`;
      }
      return `${mins} phút`;
    },
    [history]
  );

  const recordEvaluation = useCallback((staffId: number) => {
    setHistory((prev) => ({
      ...prev,
      [staffId]: Date.now(),
    }));
  }, []);

  const clearHistory = useCallback(() => {
    setHistory({});
    try {
      localStorage.removeItem(LOCAL_STORAGE_KEY);
    } catch {}
  }, []);

  return {
    hasEvaluatedRecently,
    getRemainingCooldownTime,
    recordEvaluation,
    clearHistory,
    history,
  };
}
