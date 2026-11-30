import { useState, useCallback, useEffect } from 'react';
import {
  Activity,
  LayoutGrid,
  Braces,
  History,
  RefreshCw,
  Server,
  Circle
} from 'lucide-react';
import { RequestBuilder } from './components/RequestBuilder';
import { CommunicationFlow, type Phase } from './components/CommunicationFlow';
import { ResponsePanel } from './components/ResponsePanel';
import { Examples, type ExampleDef } from './components/Examples';
import { LearnHttp } from './components/LearnHttp';
import { RequestHistory } from './components/RequestHistory';
import { useHistory, type HistoryItem } from './lib/useHistory';
import { buildResolvedRequest, executeHttpRequest, checkServerHealth, API_BASE_URL } from './utils/api';
import { generateId } from './utils/helpers';
import type { RequestConfig, ResponseData } from './types';

const SETTINGS = { useProxyForExternal: false, timeoutMs: 15000 };
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

type View = 'workspace' | 'requests' | 'history';

const VIEW_META: Record<View, { title: string }> = {
  workspace: { title: 'API Workspace' },
  requests: { title: 'API Requests' },
  history: { title: 'Request History' }
};

function defaultConfig(): RequestConfig {
  return {
    method: 'GET',
    url: `${API_BASE_URL}/api/users`,
    params: [{ id: generateId(), key: '', value: '', enabled: true }],
    headers: [{ id: generateId(), key: 'Accept', value: 'application/json', enabled: true }],
    auth: {
      type: 'none',
      bearerToken: '',
      username: '',
      password: '',
      apiKeyName: 'X-API-Key',
      apiKeyValue: '',
      apiKeyIn: 'header'
    },
    body: ''
  };
}

export default function App() {
  const [view, setView] = useState<View>('workspace');
  const [config, setConfig] = useState<RequestConfig>(defaultConfig);
  const [phase, setPhase] = useState<Phase>('idle');
  const [response, setResponse] = useState<ResponseData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeExample, setActiveExample] = useState<string | null>(null);
  const [conn, setConn] = useState<{ checking: boolean; ok: boolean }>({ checking: true, ok: false });
  const { history, record, clear } = useHistory();

  const verify = useCallback(async () => {
    setConn(prev => ({ ...prev, checking: true }));
    const res = await checkServerHealth();
    setConn({ checking: false, ok: res.ok });
  }, []);

  useEffect(() => {
    verify();
  }, [verify]);

  const handleSend = useCallback(async () => {
    let resolved;
    try {
      resolved = buildResolvedRequest(config, {});
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid request URL.');
      setPhase('error');
      return;
    }

    setLoading(true);
    setResponse(null);
    setError(null);
    setPhase('client-send');
    await sleep(350);
    setPhase('request-travel');

    try {
      const res = await executeHttpRequest(resolved, SETTINGS);
      setPhase('server-process');
      await sleep(450);
      setPhase('response-travel');
      await sleep(450);
      setPhase('client-receive');
      setResponse(res);
      if (resolved.url.includes('localhost:3001')) setConn({ checking: false, ok: true });
      record(config, {
        ok: res.status >= 200 && res.status < 300,
        status: res.status,
        responseTime: res.responseTime,
        timestamp: res.timestamp
      });
    } catch (err) {
      setPhase('error');
      setError(err instanceof Error ? err.message : 'Network error.');
      record(config, { ok: false, status: 0, responseTime: 0, timestamp: new Date().toISOString() });
    } finally {
      setLoading(false);
    }
  }, [config, record]);

  const handlePickExample = (ex: ExampleDef) => {
    setActiveExample(ex.id);
    setConfig({ ...defaultConfig(), method: ex.method, url: ex.url, body: ex.body });
    setPhase('idle');
    setResponse(null);
    setError(null);
    setView('workspace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReplay = (item: HistoryItem) => {
    setConfig(item.config);
    setActiveExample(null);
    setPhase('idle');
    setResponse(null);
    setError(null);
    setView('workspace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navItems: { id: View; label: string; icon: typeof LayoutGrid }[] = [
    { id: 'workspace', label: 'Workspace', icon: LayoutGrid },
    { id: 'requests', label: 'API Requests', icon: Braces },
    { id: 'history', label: 'Request History', icon: History }
  ];

  return (
    <div className="min-h-screen flex bg-[#0B0E14] text-slate-100">
      {/* Sidebar */}
      <aside className="hidden md:flex w-60 shrink-0 flex-col bg-[#0C1018] border-r border-[#1B2233]">
        <div className="h-16 flex items-center gap-2.5 px-4 border-b border-[#1B2233]">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sky-500 to-indigo-600 flex items-center justify-center shrink-0">
            <Activity className="w-4 h-4 text-white" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold tracking-[0.18em] text-slate-100 leading-none">NEXORA</p>
            <p className="text-[10px] text-slate-500 mt-1">API Workspace</p>
          </div>
        </div>

        <nav className="p-2 space-y-0.5">
          {navItems.map(item => {
            const Icon = item.icon;
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#161D2E] text-slate-100 border border-[#263149]'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-[#121826] border border-transparent'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="mt-auto p-3">
          <div className="rounded-lg border border-[#1B2233] bg-[#0E131E] p-3 space-y-2">
            <p className="text-[10px] uppercase tracking-wider text-slate-500">Project</p>
            <p className="text-xs font-medium text-slate-200 leading-tight">Online Shopping API</p>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
              <Server className="w-3 h-3" />
              <span className="font-mono truncate">{API_BASE_URL}</span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px]">
              <Circle className={`w-2 h-2 ${conn.ok ? 'text-emerald-400' : 'text-rose-400'}`} fill="currentColor" />
              <span className={conn.ok ? 'text-emerald-300' : 'text-rose-300'}>
                {conn.checking ? 'Connecting...' : conn.ok ? 'Local · Connected' : 'Offline'}
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top bar */}
        <header className="h-16 shrink-0 flex items-center justify-between gap-3 px-4 sm:px-6 border-b border-[#1B2233] bg-[#0C1018]/80 backdrop-blur">
          <div className="flex items-center gap-2 min-w-0">
            <span className="md:hidden w-8 h-8 rounded-lg bg-gradient-to-br from-sky-500 to-indigo-600 flex items-center justify-center">
              <Activity className="w-4 h-4 text-white" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] text-slate-500 leading-none">Online Shopping API</p>
              <h1 className="text-sm font-semibold text-slate-100 truncate leading-tight mt-0.5">
                {VIEW_META[view].title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-[#263149] bg-[#0E131E] text-[11px] text-slate-300">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
              Local Workspace
            </span>
            <button
              type="button"
              onClick={verify}
              className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-md border text-[11px] font-mono cursor-pointer ${
                conn.checking
                  ? 'bg-[#141A29] border-[#232B3E] text-slate-400'
                  : conn.ok
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                    : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${conn.checking ? 'bg-slate-400' : conn.ok ? 'bg-emerald-400' : 'bg-rose-400'}`} />
              <span>{conn.checking ? 'Connecting' : conn.ok ? 'Backend Online' : 'Backend Offline'}</span>
              <RefreshCw className={`w-3 h-3 ${conn.checking ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </header>

        {/* Mobile nav */}
        <div className="md:hidden flex gap-1 px-3 py-2 border-b border-[#1B2233] bg-[#0C1018]">
          {navItems.map(item => {
            const Icon = item.icon;
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                className={`flex-1 flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-md text-xs cursor-pointer ${
                  active ? 'bg-[#161D2E] text-slate-100 border border-[#263149]' : 'text-slate-400 border border-transparent'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content */}
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5 space-y-4">
            {view === 'workspace' && (
              <>
                <p className="text-xs text-slate-500">
                  Test APIs. Inspect responses. Understand communication.
                </p>
                <RequestBuilder config={config} onChange={setConfig} onSend={handleSend} loading={loading} />
                <CommunicationFlow phase={phase} method={config.method} status={response?.status} />
                <ResponsePanel response={response} error={error} loading={loading} />
                <Examples onPick={handlePickExample} activeId={activeExample} compact />
                <LearnHttp />
              </>
            )}

            {view === 'requests' && (
              <>
                <p className="text-xs text-slate-500">
                  A library of ready-to-run requests for the Online Shopping API backend.
                </p>
                <Examples onPick={handlePickExample} activeId={activeExample} />
                <LearnHttp />
              </>
            )}

            {view === 'history' && (
              <RequestHistory history={history} onClear={clear} onReplay={handleReplay} />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}