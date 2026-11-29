import { useState, useCallback, useRef, useEffect } from 'react';
import type { HttpMethod, VisualizationPhase, VisualizationStage, VisualizationSummary } from '../types';

const BASE_STAGES: Omit<VisualizationStage, 'isActive' | 'isCompleted'>[] = [
  {
    id: 'client-send',
    name: 'Client Creates Request',
    shortLabel: '1. Client Prepares',
    description: 'Browser builds the HTTP request line, headers, and optional JSON payload.'
  },
  {
    id: 'request-travel',
    name: 'Request Sent to Server',
    shortLabel: '2. Request Transit',
    description: 'HTTP request bytes travel across TCP/IP toward the Express server.'
  },
  {
    id: 'server-process',
    name: 'Server Processes Request',
    shortLabel: '3. Server Processes',
    description: 'Express parses the request, runs middleware/route logic, and builds a response.'
  },
  {
    id: 'response-travel',
    name: 'Response Sent to Client',
    shortLabel: '4. Response Transit',
    description: 'Server writes status code, headers, and body back over the connection.'
  },
  {
    id: 'client-receive',
    name: 'Client Receives Response',
    shortLabel: '5. Client Renders',
    description: 'Browser reads the HTTP response and displays status, headers, and body.'
  }
];

function buildStages(activePhase: VisualizationPhase): VisualizationStage[] {
  const order = BASE_STAGES.map(s => s.id);
  const activeIdx = order.indexOf(activePhase as VisualizationStage['id']);

  return BASE_STAGES.map((stage, idx) => {
    if (activePhase === 'idle' || activePhase === 'error') {
      return { ...stage, isActive: false, isCompleted: false };
    }
    if (activePhase === 'client-receive') {
      return { ...stage, isActive: false, isCompleted: true };
    }
    return {
      ...stage,
      isActive: idx === activeIdx,
      isCompleted: idx < activeIdx
    };
  });
}

export function useVisualization() {
  const [summary, setSummary] = useState<VisualizationSummary>({ phase: 'idle' });
  const [stages, setStages] = useState<VisualizationStage[]>(() => buildStages('idle'));
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(id => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const setPhase = useCallback((phase: VisualizationPhase, extra?: Partial<VisualizationSummary>) => {
    setStages(buildStages(phase));
    setSummary(prev => ({ ...prev, phase, ...extra }));
  }, []);

  const reset = useCallback(() => {
    clearTimers();
    setStages(buildStages('idle'));
    setSummary({ phase: 'idle' });
  }, [clearTimers]);

  /**
   * Runs the outbound stages (client-send -> request-travel -> server-process)
   * while the actual fetch() executes, then animates the return trip using the
   * real server response status and timing.
   */
  const runLifecycle = useCallback(
    async <T,>(
      method: HttpMethod,
      url: string,
      requestFn: () => Promise<{ response: T | null; error: string | null }>,
      extractMeta: (res: T) => { status: number; statusText: string; responseTime: number }
    ) => {
      clearTimers();
      setPhase('client-send', {
        method,
        url,
        status: undefined,
        statusText: undefined,
        responseTime: undefined,
        errorMessage: undefined
      });

      const wait = (ms: number) =>
        new Promise<void>(resolve => {
          const id = window.setTimeout(resolve, ms);
          timersRef.current.push(id);
        });

      await wait(320);
      setPhase('request-travel');

      const fetchPromise = requestFn();
      await wait(620);
      setPhase('server-process');

      const result = await fetchPromise;

      if (result.error && !result.response) {
        setPhase('error', { errorMessage: result.error });
        return result;
      }

      if (result.response) {
        const meta = extractMeta(result.response);
        await wait(320);
        setPhase('response-travel', meta);
        await wait(620);
        setPhase('client-receive', meta);
      }

      return result;
    },
    [clearTimers, setPhase]
  );

  const isAnimating =
    summary.phase !== 'idle' &&
    summary.phase !== 'client-receive' &&
    summary.phase !== 'error';

  return { stages, summary, isAnimating, runLifecycle, reset };
}
