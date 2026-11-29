import { useState } from 'react';
import {
  Send,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  RotateCcw,
  Code2,
  ListFilter,
  Info
} from 'lucide-react';
import type { DemoScenario, HttpMethod, RequestData, RequestHeaders } from '../types';
import { DEMO_SCENARIOS } from '../utils/demos';
import { API_BASE_URL } from '../utils/api';
import {
  formatJson,
  isValidUrl,
  isValidJson,
  getMethodColor,
  METHOD_EXPLANATIONS
} from '../utils/helpers';

interface HeaderRow {
  id: string;
  key: string;
  value: string;
}

interface RequestBuilderProps {
  onSend: (request: RequestData) => void;
  isLoading: boolean;
  initialRequest?: RequestData | null;
  onResetServerData?: () => void;
}

const METHODS: HttpMethod[] = ['GET', 'POST', 'PUT', 'DELETE'];

function headersToRows(headers: RequestHeaders): HeaderRow[] {
  const entries = Object.entries(headers);
  if (entries.length === 0) {
    return [{ id: 'row-0', key: '', value: '' }];
  }
  return entries.map(([key, value], idx) => ({
    id: `row-${Date.now()}-${idx}`,
    key,
    value
  }));
}

function rowsToHeaders(rows: HeaderRow[]): RequestHeaders {
  const result: RequestHeaders = {};
  rows.forEach(row => {
    const k = row.key.trim();
    if (k) {
      result[k] = row.value;
    }
  });
  return result;
}

export function RequestBuilder({
  onSend,
  isLoading,
  initialRequest,
  onResetServerData
}: RequestBuilderProps) {
  const [method, setMethod] = useState<HttpMethod>(initialRequest?.method ?? 'GET');
  const [url, setUrl] = useState(initialRequest?.url ?? `${API_BASE_URL}/api/users`);
  const [headerRows, setHeaderRows] = useState<HeaderRow[]>(() =>
    initialRequest
      ? headersToRows(initialRequest.headers)
      : [{ id: 'row-init', key: 'Accept', value: 'application/json' }]
  );
  const [body, setBody] = useState(initialRequest?.body ?? '');
  const [activeTab, setActiveTab] = useState<'headers' | 'body'>(
    initialRequest?.body ? 'body' : 'headers'
  );
  const [urlError, setUrlError] = useState<string | null>(null);
  const [bodyError, setBodyError] = useState<string | null>(null);
  const [activeDemoId, setActiveDemoId] = useState<string | null>(
    initialRequest ? null : 'demo-get-success'
  );

  const validateUrl = (value: string) => {
    if (!value.trim()) {
      setUrlError('Please enter a URL.');
      return false;
    }
    if (!isValidUrl(value)) {
      setUrlError('Enter a valid URL starting with http:// or https:// (e.g. http://localhost:3001/api/users).');
      return false;
    }
    setUrlError(null);
    return true;
  };

  const validateBody = (value: string) => {
    if (!value.trim()) {
      setBodyError(null);
      return true;
    }
    if (!isValidJson(value)) {
      setBodyError('Invalid JSON format. Check your quotes, colons, and brackets.');
      return false;
    }
    setBodyError(null);
    return true;
  };

  const handleSend = () => {
    const urlOk = validateUrl(url);
    const hasPayload = method === 'POST' || method === 'PUT';
    const bodyOk = hasPayload ? validateBody(body) : true;
    if (!urlOk || !bodyOk) return;

    onSend({
      method,
      url: url.trim(),
      headers: rowsToHeaders(headerRows),
      body: hasPayload ? body.trim() : ''
    });
  };

  const handleLoadDemo = (demo: DemoScenario) => {
    setMethod(demo.method);
    setUrl(demo.url);
    setHeaderRows(headersToRows(demo.headers));
    setBody(demo.body);
    setUrlError(null);
    setBodyError(null);
    setActiveDemoId(demo.id);
    setActiveTab(demo.method === 'POST' || demo.method === 'PUT' ? 'body' : 'headers');
  };

  const handleClear = () => {
    setMethod('GET');
    setUrl(`${API_BASE_URL}/api/users`);
    setHeaderRows([{ id: `row-${Date.now()}`, key: 'Accept', value: 'application/json' }]);
    setBody('');
    setUrlError(null);
    setBodyError(null);
    setActiveDemoId(null);
  };

  const addHeaderRow = () => {
    setHeaderRows(prev => [...prev, { id: `row-${Date.now()}`, key: '', value: '' }]);
  };

  const updateHeaderRow = (id: string, field: 'key' | 'value', val: string) => {
    setHeaderRows(prev => prev.map(row => (row.id === id ? { ...row, [field]: val } : row)));
  };

  const removeHeaderRow = (id: string) => {
    setHeaderRows(prev => {
      const next = prev.filter(row => row.id !== id);
      return next.length > 0 ? next : [{ id: `row-${Date.now()}`, key: '', value: '' }];
    });
  };

  const activeHeaderCount = headerRows.filter(r => r.key.trim()).length;
  const supportsBody = method === 'POST' || method === 'PUT';

  return (
    <section className="bg-[#111622] border border-[#232B3E] rounded-xl overflow-hidden">
      {/* Header Bar */}
      <div className="px-5 py-3.5 border-b border-[#232B3E] flex flex-wrap items-center justify-between gap-3 bg-[#141A29]">
        <div className="flex items-center gap-2.5">
          <span className="w-2 h-2 rounded-full bg-sky-400" />
          <h2 className="text-sm font-semibold text-slate-100 tracking-tight">
            1. Build HTTP Request
          </h2>
        </div>
        <div className="flex items-center gap-2">
          {onResetServerData && (
            <button
              type="button"
              onClick={onResetServerData}
              disabled={isLoading}
              className="px-2.5 py-1 text-xs font-medium text-slate-300 bg-[#181F2E] border border-[#2A344B] rounded-md hover:border-slate-500 hover:text-white transition-colors disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
              title="Restore the original 3 sample users on the server"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Sample Data
            </button>
          )}
          <button
            type="button"
            onClick={handleClear}
            disabled={isLoading}
            className="px-2.5 py-1 text-xs font-medium text-slate-400 bg-[#181F2E] border border-[#2A344B] rounded-md hover:text-slate-200 hover:border-slate-500 transition-colors disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear
          </button>
        </div>
      </div>

      {/* Quick Demonstrations Strip */}
      <div className="px-5 py-3.5 border-b border-[#232B3E] bg-[#0E131E]">
        <div className="flex items-center gap-2 mb-2.5">
          <Sparkles className="w-3.5 h-3.5 text-sky-400" />
          <span className="text-xs font-medium text-slate-300">Quick Demonstrations</span>
          <span className="text-[11px] text-slate-500">— pick an example, then click Send Request</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {DEMO_SCENARIOS.map(demo => {
            const isSelected = activeDemoId === demo.id;
            return (
              <button
                key={demo.id}
                type="button"
                onClick={() => handleLoadDemo(demo)}
                title={demo.description}
                className={`px-3 py-2 rounded-lg text-left border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-sky-500/15 border-sky-500/50 text-sky-100'
                    : 'bg-[#161C2B] border-[#232B3E] text-slate-300 hover:border-slate-500 hover:bg-[#1B2336]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`px-1.5 py-0.5 text-[10px] font-mono font-semibold rounded border ${getMethodColor(demo.method)}`}>
                    {demo.method}
                  </span>
                  <span className="text-[11px] font-medium text-slate-200 truncate">
                    {demo.shortLabel.replace(/^(GET|POST|PUT|DELETE)\s*/, '')}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1.5 line-clamp-1">{demo.description}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main URL + Method + Send Row */}
      <div className="p-5 space-y-4">
        <div className="flex flex-col sm:flex-row gap-2.5">
          {/* Method Selector */}
          <div className="flex bg-[#0B0E14] border border-[#232B3E] rounded-lg p-1 shrink-0">
            {METHODS.map(m => {
              const active = method === m;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setMethod(m);
                    setActiveDemoId(null);
                    if (m === 'GET' || m === 'DELETE') {
                      setBodyError(null);
                    } else {
                      validateBody(body);
                    }
                  }}
                  className={`px-2.5 py-1.5 text-xs font-mono font-semibold rounded-md transition-all cursor-pointer ${
                    active
                      ? `${getMethodColor(m)} border`
                      : 'text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  {m}
                </button>
              );
            })}
          </div>

          {/* URL Input */}
          <div className="flex-1 min-w-0">
            <input
              type="text"
              value={url}
              onChange={e => {
                setUrl(e.target.value);
                setActiveDemoId(null);
                validateUrl(e.target.value);
              }}
              onKeyDown={e => {
                if (e.key === 'Enter' && !isLoading) {
                  handleSend();
                }
              }}
              onBlur={() => validateUrl(url)}
              placeholder="http://localhost:3001/api/users"
              disabled={isLoading}
              aria-label="Request URL"
              className={`w-full px-3.5 py-2.5 bg-[#0B0E14] border rounded-lg text-slate-100 placeholder-slate-500 font-mono text-sm focus:outline-none transition-colors ${
                urlError
                  ? 'border-rose-500/60 focus:border-rose-400'
                  : 'border-[#232B3E] focus:border-sky-500/70'
              }`}
            />
          </div>

          {/* Send Button */}
          <button
            type="button"
            onClick={handleSend}
            disabled={isLoading || Boolean(urlError) || (supportsBody && Boolean(bodyError))}
            className="px-5 py-2.5 bg-sky-600 hover:bg-sky-500 disabled:bg-sky-600/40 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2 shrink-0 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>{isLoading ? 'Sending...' : 'Send Request'}</span>
          </button>
        </div>

        {urlError && (
          <div className="flex items-center gap-2 text-xs text-rose-300 bg-rose-500/10 border border-rose-500/25 rounded-lg px-3 py-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{urlError}</span>
          </div>
        )}

        {/* Simple Method Explanation */}
        <div className="flex items-start gap-2.5 px-3.5 py-2.5 rounded-lg bg-[#0E131E] border border-[#1E2638] text-xs text-slate-300">
          <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">{METHOD_EXPLANATIONS[method]}</p>
        </div>

        {/* Headers & Body Tabs */}
        <div className="border border-[#232B3E] rounded-lg overflow-hidden bg-[#0E131E]">
          <div className="flex items-center justify-between px-3 py-2 border-b border-[#232B3E] bg-[#141A29]">
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => setActiveTab('headers')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'headers'
                    ? 'bg-[#1D2538] text-slate-100 border border-[#2F3B57]'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                <ListFilter className="w-3.5 h-3.5" />
                Headers
                <span className="px-1.5 py-0.2 rounded bg-[#0B0E14] text-slate-400 font-mono text-[10px]">
                  {activeHeaderCount}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('body')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'body'
                    ? 'bg-[#1D2538] text-slate-100 border border-[#2F3B57]'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                <Code2 className="w-3.5 h-3.5" />
                Body (JSON)
                {supportsBody && body.trim() && (
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                )}
              </button>
            </div>

            {activeTab === 'headers' ? (
              <button
                type="button"
                onClick={addHeaderRow}
                className="px-2.5 py-1 text-xs font-medium text-sky-300 hover:text-sky-200 bg-sky-500/10 border border-sky-500/25 rounded-md flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Header
              </button>
            ) : (
              <button
                type="button"
                onClick={() => body.trim() && setBody(formatJson(body))}
                disabled={!body.trim() || !isValidJson(body)}
                className="px-2.5 py-1 text-xs font-medium text-slate-300 bg-[#181F2E] border border-[#2A344B] rounded-md hover:text-white disabled:opacity-40 cursor-pointer"
              >
                Format JSON
              </button>
            )}
          </div>

          {activeTab === 'headers' && (
            <div className="p-3 space-y-2">
              {headerRows.map(row => (
                <div key={row.id} className="grid grid-cols-12 gap-2 items-center">
                  <input
                    type="text"
                    value={row.key}
                    onChange={e => updateHeaderRow(row.id, 'key', e.target.value)}
                    placeholder="Header name (e.g. Content-Type)"
                    className="col-span-5 px-3 py-1.5 bg-[#0B0E14] border border-[#232B3E] rounded-md text-xs font-mono text-sky-200 placeholder-slate-600 focus:outline-none focus:border-sky-500/60"
                  />
                  <input
                    type="text"
                    value={row.value}
                    onChange={e => updateHeaderRow(row.id, 'value', e.target.value)}
                    placeholder="Value (e.g. application/json)"
                    className="col-span-6 px-3 py-1.5 bg-[#0B0E14] border border-[#232B3E] rounded-md text-xs font-mono text-emerald-200 placeholder-slate-600 focus:outline-none focus:border-sky-500/60"
                  />
                  <button
                    type="button"
                    onClick={() => removeHeaderRow(row.id)}
                    aria-label="Remove header"
                    className="col-span-1 flex items-center justify-center p-1.5 text-slate-500 hover:text-rose-400 rounded-md hover:bg-rose-500/10 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              <p className="text-[11px] text-slate-500 pt-1">
                Browser-managed headers like <code className="text-slate-400">Host</code>, <code className="text-slate-400">User-Agent</code>, and <code className="text-slate-400">Origin</code> are added automatically.
              </p>
            </div>
          )}

          {activeTab === 'body' && (
            <div className="p-3 space-y-2">
              {!supportsBody && (
                <div className="text-xs text-slate-300 bg-[#141A29] border border-[#232B3E] rounded-md px-3 py-2">
                  <span className="font-mono font-semibold text-sky-300">{method}</span> requests do not send a JSON body. Pick <span className="font-mono font-semibold text-emerald-300">POST</span> or <span className="font-mono font-semibold text-amber-300">PUT</span> to send data.
                </div>
              )}

              <textarea
                value={body}
                onChange={e => {
                  setBody(e.target.value);
                  setActiveDemoId(null);
                  if (supportsBody) {
                    validateBody(e.target.value);
                  }
                }}
                onBlur={() => supportsBody && validateBody(body)}
                placeholder='{"name": "David Brown", "email": "david@example.com", "role": "user"}'
                rows={5}
                spellCheck={false}
                disabled={!supportsBody || isLoading}
                className={`w-full px-3.5 py-2.5 bg-[#0B0E14] border rounded-lg text-slate-100 placeholder-slate-600 font-mono text-xs leading-relaxed resize-y focus:outline-none disabled:opacity-50 ${
                  bodyError
                    ? 'border-rose-500/60 focus:border-rose-400'
                    : 'border-[#232B3E] focus:border-sky-500/60'
                }`}
              />

              <div className="flex items-center justify-between text-xs min-h-[20px]">
                {bodyError ? (
                  <span className="text-rose-300 flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    {bodyError}
                  </span>
                ) : body.trim() && isValidJson(body) ? (
                  <span className="text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Valid JSON ({new Blob([body]).size} bytes ready to send)
                  </span>
                ) : (
                  <span className="text-slate-500">JSON data sent to the server with POST or PUT</span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
