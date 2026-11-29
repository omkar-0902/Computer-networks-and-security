import { useState, useCallback, useEffect } from 'react';
import {
  Activity,
  BookOpen,
  Clock,
  Layers,
  Menu,
  X,
  SearchCode,
  Send,
  RefreshCw
} from 'lucide-react';
import { RequestBuilder } from './components/RequestBuilder';
import { Visualization } from './components/Visualization';
import { ResponseViewer } from './components/ResponseViewer';
import { RequestHistory } from './components/RequestHistory';
import { Inspector } from './components/Inspector';
import { LearningMode } from './components/LearningMode';
import { Lifecycle } from './components/Lifecycle';
import { useRequestHistory, useRequestSender } from './hooks/useRequest';
import { useVisualization } from './hooks/useVisualization';
import { API_BASE_URL, checkServerHealth } from './utils/api';
import type { RequestData, HistoryEntry, InspectorData } from './types';

type Tab = 'builder' | 'inspector' | 'history' | 'lifecycle' | 'learning';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('builder');
  const [selectedHistoryId, setSelectedHistoryId] = useState<string | null>(null);
  const [inspectorData, setInspectorData] = useState<InspectorData | null>(null);
  const [builderSeedRequest, setBuilderSeedRequest] = useState<{ key: number; data: RequestData } | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [serverStatus, setServerStatus] = useState<{ checking: boolean; ok: boolean; latency?: number }>({
    checking: true,
    ok: false
  });

  const { history, addToHistory, clearHistory } = useRequestHistory();
  const { executeRequest, isLoading, error } = useRequestSender();
  const { stages, summary, isAnimating, runLifecycle } = useVisualization();

  const verifyBackend = useCallback(async () => {
    setServerStatus(prev => ({ ...prev, checking: true }));
    const res = await checkServerHealth();
    setServerStatus({ checking: false, ok: res.ok, latency: res.latency });
  }, []);

  useEffect(() => {
    let active = true;
    checkServerHealth().then(res => {
      if (active) {
        setServerStatus({ checking: false, ok: res.ok, latency: res.latency });
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handleSendRequest = useCallback(
    async (requestData: RequestData) => {
      const result = await runLifecycle(
        requestData.method,
        requestData.url,
        () => executeRequest(requestData),
        res => ({
          status: res.status,
          statusText: res.statusText,
          responseTime: res.responseTime
        })
      );

      if (result.response) {
        const entry = addToHistory(requestData, result.response, null);
        setSelectedHistoryId(entry.id);
        setInspectorData({
          request: {
            method: requestData.method,
            url: requestData.url,
            httpVersion: 'HTTP/1.1',
            headers: requestData.headers,
            body: requestData.body
          },
          response: result.response,
          error: null
        });
        setServerStatus(prev => ({ ...prev, ok: true }));
      } else {
        const errMsg = result.error || 'Unknown network error';
        const entry = addToHistory(requestData, null, errMsg);
        setSelectedHistoryId(entry.id);
        setInspectorData({
          request: {
            method: requestData.method,
            url: requestData.url,
            httpVersion: 'HTTP/1.1',
            headers: requestData.headers,
            body: requestData.body
          },
          response: null,
          error: errMsg
        });
      }
    },
    [runLifecycle, executeRequest, addToHistory]
  );

  const handleResetServerData = useCallback(() => {
    handleSendRequest({
      method: 'POST',
      url: `${API_BASE_URL}/api/reset`,
      headers: { 'Content-Type': 'application/json' },
      body: '{}'
    });
  }, [handleSendRequest]);

  const handleHistorySelect = useCallback((entry: HistoryEntry) => {
    setSelectedHistoryId(entry.id);
    setInspectorData({
      request: {
        method: entry.request.method,
        url: entry.request.url,
        httpVersion: 'HTTP/1.1',
        headers: entry.request.headers,
        body: entry.request.body
      },
      response: entry.response,
      error: entry.error
    });
    setActiveTab('inspector');
  }, []);

  const handleLoadIntoBuilder = useCallback((request: RequestData) => {
    setBuilderSeedRequest({ key: Date.now(), data: { ...request } });
    setActiveTab('builder');
  }, []);

  const handleHistoryClear = useCallback(() => {
    clearHistory();
    setSelectedHistoryId(null);
  }, [clearHistory]);

  const tabs: { id: Tab; label: string; badge?: number; icon: React.ReactNode }[] = [
    { id: 'builder', label: 'Simulator', icon: <Send className="w-4 h-4" /> },
    { id: 'inspector', label: 'Inspector', icon: <SearchCode className="w-4 h-4" /> },
    { id: 'history', label: 'History', badge: history.length || undefined, icon: <Clock className="w-4 h-4" /> },
    { id: 'lifecycle', label: 'Lifecycle', icon: <Layers className="w-4 h-4" /> },
    { id: 'learning', label: 'Learn HTTP', icon: <BookOpen className="w-4 h-4" /> }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0E14] text-slate-100">
      {/* Top Application Header */}
      <header className="sticky top-0 z-40 bg-[#0E121B]/95 backdrop-blur border-b border-[#232B3E]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-sky-600/20 border border-sky-500/40 flex items-center justify-center shrink-0">
              <Activity className="w-4 h-4 text-sky-400" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm font-semibold text-slate-100 tracking-tight truncate">
                HTTP Request &amp; Response Simulator
              </h1>
              <p className="text-[11px] text-slate-500 truncate">
                Computer Networks &amp; Security Lab
              </p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1 bg-[#0B0E14] border border-[#232B3E] rounded-lg p-1">
            {tabs.map(tab => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer ${
                    active
                      ? 'bg-[#1A2234] text-slate-100 border border-[#2D3A54]'
                      : 'text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                  {tab.badge !== undefined && (
                    <span className="px-1.5 py-0.2 rounded bg-sky-500/15 text-sky-300 font-mono text-[10px]">
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Backend Health Pill + Mobile Menu Button */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={verifyBackend}
              title="Click to check Express backend health (/api/health)"
              className={`hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-md border text-[11px] font-mono transition-colors cursor-pointer ${
                serverStatus.checking
                  ? 'bg-[#141A29] border-[#232B3E] text-slate-400'
                  : serverStatus.ok
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  serverStatus.checking
                    ? 'bg-slate-400'
                    : serverStatus.ok
                    ? 'bg-emerald-400'
                    : 'bg-rose-400'
                }`}
              />
              <span>
                {serverStatus.checking
                  ? 'Checking :3001'
                  : serverStatus.ok
                  ? `Express :3001 (${serverStatus.latency ?? 1}ms)`
                  : 'Server Offline'}
              </span>
              <RefreshCw className={`w-3 h-3 ${serverStatus.checking ? 'animate-spin' : ''}`} />
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(prev => !prev)}
              aria-label="Toggle navigation menu"
              className="md:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-[#181F2E]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#232B3E] bg-[#0E121B] px-4 py-3 space-y-1">
            {tabs.map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium ${
                  activeTab === tab.id
                    ? 'bg-sky-500/15 text-sky-200 border border-sky-500/30'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-[#161C2B]'
                }`}
              >
                <span className="flex items-center gap-2">
                  {tab.icon}
                  <span>{tab.label}</span>
                </span>
                {tab.badge !== undefined && (
                  <span className="px-1.5 py-0.5 rounded bg-[#0B0E14] text-sky-300 font-mono text-[10px]">
                    {tab.badge}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Main Content Workspace */}
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 py-6">
        {activeTab === 'builder' && (
          <div className="grid lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7 space-y-5">
              <RequestBuilder
                key={builderSeedRequest?.key ?? 'default'}
                onSend={handleSendRequest}
                isLoading={isLoading}
                initialRequest={builderSeedRequest?.data ?? null}
                onResetServerData={handleResetServerData}
              />
              <Visualization
                stages={stages}
                summary={summary}
                isAnimating={isAnimating}
              />
            </div>
            <div className="lg:col-span-5">
              <ResponseViewer
                response={inspectorData?.response ?? null}
                error={error}
                isLoading={isLoading}
                onOpenInspector={inspectorData ? () => setActiveTab('inspector') : undefined}
              />
            </div>
          </div>
        )}

        {activeTab === 'inspector' && (
          <Inspector
            data={inspectorData}
            onLoadIntoBuilder={handleLoadIntoBuilder}
          />
        )}

        {activeTab === 'history' && (
          <RequestHistory
            history={history}
            onSelect={handleHistorySelect}
            onReplay={handleLoadIntoBuilder}
            onClear={handleHistoryClear}
            selectedId={selectedHistoryId}
          />
        )}

        {activeTab === 'lifecycle' && <Lifecycle />}

        {activeTab === 'learning' && <LearningMode />}
      </main>

      <footer className="border-t border-[#1E2638] py-4 px-4 sm:px-6">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>HTTP Request &amp; Response Simulator — Computer Networks &amp; Security Project</span>
          <span className="font-mono text-[11px] text-slate-600">
            React · TypeScript · Tailwind CSS · Express.js
          </span>
        </div>
      </footer>
    </div>
  );
}
