import { useState, useEffect, useCallback } from 'react';
import type { RequestConfig } from '../types';

export interface HistoryItem {
  id: string;
  method: string;
  url: string;
  ok: boolean;
  status: number;
  responseTime: number;
  timestamp: string;
  config: RequestConfig;
}

const STORAGE_KEY = 'http-analyzer-history';

export function useHistory() {
  const [history, setHistory] = useState<HistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  }, [history]);

  const record = useCallback((config: RequestConfig, result: { ok: boolean; status: number; responseTime: number; timestamp: string }) => {
    const item: HistoryItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      method: config.method,
      url: config.url,
      ok: result.ok,
      status: result.status,
      responseTime: result.responseTime,
      timestamp: result.timestamp,
      config
    };
    setHistory(prev => [item, ...prev].slice(0, 50));
  }, []);

  const clear = useCallback(() => setHistory([]), []);

  return { history, record, clear };
}