import { useState, useCallback, useEffect } from 'react';
import {
  Activity,
  BookOpen,
  Clock,
  FolderOpen,
  FlaskConical,
  Send,
  Menu,
  X,
  RefreshCw
} from 'lucide-react';
import { Workspace } from './components/Workspace';
import { CollectionsView } from './components/CollectionsView';
import { RequestHistory } from './components/RequestHistory';
import { TestingView } from './components/TestingView';
import { LearningMode } from './components/LearningMode';
import { useRequestHistory, useRequestSender } from './hooks/useRequest';
import { useCollections } from './hooks/useCollections';
import { buildResolvedRequest, checkServerHealth } from './utils/api';
import { runAssertions } from './utils/assertions';
import { createDefaultRequestConfig, generateId } from './utils/helpers';
import type { HistoryEntry, RequestConfig, RequestData, RequestTab, SavedRequest } from './types';

// Default variables – base_url resolves {{base_url}} in saved requests without needing an Environments UI
const DEFAULT_VARIABLES: Record<string, string> = {
  base_url: 'http://localhost:3001',
  user_id: '1'
};

type NavSection = 'workspace' | 'collections' | 'history' | 'testing' | 'learning';

function createNewTab(
  name = 'Untitled Request',
  config?: RequestConfig,
  savedRequest?: SavedRequest
): RequestTab {
  return {
    id: generateId(),
    name,
    savedRequestId: savedRequest?.id,
    collectionId: savedRequest?.collectionId,
    isDirty: false,
    config: config || createDefaultRequestConfig({ url: '{{base_url}}/api/users' }),
    assertions: savedRequest?.assertions || [
      { id: generateId(), type: 'status_equals', expected: '200', enabled: true }
    ],
    response: null,
    error: null,
    assertionResults: []
  };
}

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('workspace');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [tabs, setTabs] = useState<RequestTab[]>(() => [createNewTab('List Users')]);
  const [activeTabId, setActiveTabId] = useState<string>(() => tabs[0].id);
  const [selectedHistoryId, setSelectedHistoryId] = useState<string | null>(null);
  const [serverStatus, setServerStatus] = useState<{ checking: boolean; ok: boolean; latency?: number }>({
    checking: true,
    ok: false
  });

  const { history, addToHistory, clearHistory } = useRequestHistory();
  const { executeRequest, cancelRequest, isLoading } = useRequestSender();
  const {
    collections,
    savedRequests,
    createCollection,
    renameCollection,
    deleteCollection,
    saveRequest,
    deleteSavedRequest
  } = useCollections();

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

  const updateTab = useCallback((id: string, updater: (tab: RequestTab) => RequestTab) => {
    setTabs(prev => prev.map(t => (t.id === id ? updater(t) : t)));
  }, []);

  const handleSendTab = useCallback(
    async (tab: RequestTab) => {
      let resolved: RequestData;
      try {
        resolved = buildResolvedRequest(tab.config, DEFAULT_VARIABLES);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Invalid request URL';
        updateTab(tab.id, t => ({ ...t, response: null, error: msg, assertionResults: [] }));
        return;
      }

      const { response, error } = await executeRequest(resolved, { useProxy: false, timeoutMs: 30000 });
      const assertionResults = runAssertions(tab.assertions, response);

      updateTab(tab.id, t => ({
        ...t,
        response,
        error,
        assertionResults
      }));

      addToHistory(resolved, response, error, tab.config);
      if (response && resolved.url.includes('localhost:3001')) {
        setServerStatus(prev => ({ ...prev, ok: true }));
      }
    },
    [executeRequest, updateTab, addToHistory]
  );

  const handleNewTab = useCallback(() => {
    const newTab = createNewTab();
    setTabs(prev => [...prev, newTab]);
    setActiveTabId(newTab.id);
    setActiveSection('workspace');
  }, []);

  const handleCloseTab = useCallback(
    (id: string) => {
      setTabs(prev => {
        if (prev.length <= 1) return prev;
        const next = prev.filter(t => t.id !== id);
        if (activeTabId === id) {
          setActiveTabId(next[next.length - 1].id);
        }
        return next;
      });
    },
    [activeTabId]
  );

  const handleSaveToCollection = useCallback(
    (tab: RequestTab, name: string, collectionId: string) => {
      const savedId = saveRequest(
        name,
        collectionId,
        tab.config,
        tab.assertions,
        tab.savedRequestId
      );
      updateTab(tab.id, t => ({
        ...t,
        name,
        savedRequestId: savedId,
        collectionId,
        isDirty: false
      }));
    },
    [saveRequest, updateTab]
  );

  const handleOpenSavedRequest = useCallback(
    (saved: SavedRequest, runImmediately = false) => {
      const existing = tabs.find(t => t.savedRequestId === saved.id);
      if (existing) {
        setActiveTabId(existing.id);
        setActiveSection('workspace');
        if (runImmediately) {
          handleSendTab(existing);
        }
        return;
      }
      const newTab = createNewTab(saved.name, saved.config, saved);
      setTabs(prev => [...prev, newTab]);
      setActiveTabId(newTab.id);
      setActiveSection('workspace');
      if (runImmediately) {
        handleSendTab(newTab);
      }
    },
    [tabs, handleSendTab]
  );

  const handleReplayHistory = useCallback(
    (entry: HistoryEntry) => {
      const cfg =
        entry.config ||
        createDefaultRequestConfig({
          method: entry.request.method,
          url: entry.request.url,
          body: entry.request.body
        });
      const newTab = createNewTab(`${entry.request.method} Replay`, cfg);
      newTab.response = entry.response;
      newTab.error = entry.error;
      setTabs(prev => [...prev, newTab]);
      setActiveTabId(newTab.id);
      setActiveSection('workspace');
    },
    []
  );

  const navItems: { id: NavSection; label: string; desc: string; badge?: number; icon: React.ReactNode }[] = [
    { id: 'workspace', label: 'Request Builder', desc: 'Build and send API requests', icon: <Send className="w-4 h-4" /> },
    { id: 'collections', label: 'Collections', desc: 'Saved API requests', badge: savedRequests.length, icon: <FolderOpen className="w-4 h-4" /> },
    { id: 'history', label: 'History', desc: 'Previous requests', badge: history.length || undefined, icon: <Clock className="w-4 h-4" /> },
    { id: 'testing', label: 'API Testing', desc: 'Check if APIs work', icon: <FlaskConical className="w-4 h-4" /> },
    { id: 'learning', label: 'Learn HTTP', desc: 'HTTP concepts & methods', icon: <BookOpen className="w-4 h-4" /> }
  ];

  const activeTab = tabs.find(t => t.id === activeTabId) || tabs[0];

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0E14] text-slate-100">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 h-14 bg-[#0E121B]/95 backdrop-blur border-b border-[#232B3E] px-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setMobileNavOpen(prev => !prev)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#181F2E]"
            aria-label="Toggle sidebar"
          >
            {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <div className="w-8 h-8 rounded-lg bg-sky-600/20 border border-sky-500/40 flex items-center justify-center shrink-0">
            <Activity className="w-4 h-4 text-sky-400" />
          </div>
          <div className="min-w-0">
            <h1 className="text-sm font-semibold text-slate-100 tracking-tight truncate">
              HTTP Client &amp; REST API Testing Platform
            </h1>
            <p className="text-[11px] text-slate-500 truncate">Computer Networks &amp; Security</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Backend Health Pill */}
          <button
            type="button"
            onClick={verifyBackend}
            className={`hidden sm:flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-[11px] font-mono cursor-pointer ${serverStatus.checking
              ? 'bg-[#141A29] border-[#232B3E] text-slate-400'
              : serverStatus.ok
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
              }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${serverStatus.checking ? 'bg-slate-400' : serverStatus.ok ? 'bg-emerald-400' : 'bg-rose-400'
                }`}
            />
            <span>
              {serverStatus.checking
                ? 'Checking backend...'
                : serverStatus.ok
                  ? `Express API: Online (${serverStatus.latency ?? 1}ms)`
                  : 'Express API: Offline'}
            </span>
            <RefreshCw className={`w-3 h-3 ${serverStatus.checking ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </header>

      <div className="flex-1 flex min-h-0">
        {/* Left Sidebar */}
        <aside
          className={`${mobileNavOpen ? 'fixed inset-y-14 left-0 z-40 block' : 'hidden'
            } lg:block w-56 shrink-0 bg-[#0E121B] border-r border-[#232B3E] p-3 space-y-1`}
        >
          {navItems.map(item => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveSection(item.id);
                  setMobileNavOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${active
                    ? 'bg-sky-500/15 text-sky-200 border border-sky-500/30'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-[#161C2B] border border-transparent'
                  }`}
              >
                <span className="flex items-center gap-2.5">
                  {item.icon}
                  <span className="flex flex-col items-start">
                    <span>{item.label}</span>
                    <span className={`text-[10px] font-normal ${active ? 'text-sky-300/70' : 'text-slate-500'}`}>{item.desc}</span>
                  </span>
                </span>
                {item.badge !== undefined && (
                  <span className="px-1.5 py-0.2 rounded bg-[#0B0E14] text-slate-400 font-mono text-[10px]">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 overflow-y-auto">
          <div className="max-w-[1280px] mx-auto space-y-5">
            {activeSection === 'workspace' && (
              <Workspace
                tabs={tabs}
                activeTabId={activeTabId}
                onSelectTab={setActiveTabId}
                onNewTab={handleNewTab}
                onCloseTab={handleCloseTab}
                onUpdateTab={updateTab}
                onSendTab={handleSendTab}
                onCancelRequest={cancelRequest}
                isLoading={isLoading}
                variables={DEFAULT_VARIABLES}
                collections={collections}
                onSaveToCollection={handleSaveToCollection}
              />
            )}

            {activeSection === 'collections' && (
              <CollectionsView
                collections={collections}
                savedRequests={savedRequests}
                onCreateCollection={createCollection}
                onRenameCollection={renameCollection}
                onDeleteCollection={deleteCollection}
                onOpenRequest={req => handleOpenSavedRequest(req, false)}
                onRunRequest={req => handleOpenSavedRequest(req, true)}
                onDeleteRequest={deleteSavedRequest}
              />
            )}

            {activeSection === 'history' && (
              <RequestHistory
                history={history}
                onSelect={entry => {
                  setSelectedHistoryId(entry.id);
                  handleReplayHistory(entry);
                }}
                onReplay={entry => {
                  const cfg = createDefaultRequestConfig({
                    method: entry.method,
                    url: entry.url,
                    body: entry.body
                  });
                  const newTab = createNewTab(`${entry.method} Replay`, cfg);
                  setTabs(prev => [...prev, newTab]);
                  setActiveTabId(newTab.id);
                  setActiveSection('workspace');
                }}
                onClear={clearHistory}
                selectedId={selectedHistoryId}
              />
            )}

            {activeSection === 'testing' && (
              <TestingView
                activeTab={activeTab}
                onRunTab={handleSendTab}
                isLoading={isLoading}
              />
            )}

            {activeSection === 'learning' && <LearningMode />}
          </div>
        </main>
      </div>
    </div>
  );
}
