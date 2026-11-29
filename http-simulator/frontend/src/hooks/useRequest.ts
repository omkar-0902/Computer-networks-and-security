import { useState, useCallback, useEffect } from 'react';
import type { HistoryEntry, RequestData, ResponseData } from '../types';
import { generateId } from '../utils/helpers';
import { sendRequest } from '../utils/api';

const STORAGE_KEY = 'http-simulator-history';

export function useRequestHistory() {
  const [history, setHistory] = useState<HistoryEntry[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return [];
      }
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  }, [history]);

  const addToHistory = useCallback(
    (request: RequestData, response: ResponseData | null, error: string | null) => {
      const entry: HistoryEntry = {
        id: generateId(),
        timestamp: response?.timestamp || new Date().toISOString(),
        request,
        response,
        error
      };
      setHistory(prev => [entry, ...prev].slice(0, 50));
      return entry;
    },
    []
  );

  const clearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  return { history, addToHistory, clearHistory };
}

export interface RequestExecutionResult {
  response: ResponseData | null;
  error: string | null;
}

export function useRequestSender() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const executeRequest = useCallback(async (requestData: RequestData): Promise<RequestExecutionResult> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await sendRequest(requestData);
      return { response, error: null };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      setError(errorMessage);
      return { response: null, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { executeRequest, isLoading, error };
}
