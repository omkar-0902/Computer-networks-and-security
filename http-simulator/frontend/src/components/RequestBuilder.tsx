import { useState } from 'react';
import { Send, Plus, Trash2, ChevronDown, Code2, ListFilter, SlidersHorizontal, Loader2 } from 'lucide-react';
import type { HttpMethod, KeyValueItem, RequestConfig } from '../types';
import { generateId, getMethodColor, isValidJson, isValidUrl } from '../utils/helpers';

interface RequestBuilderProps {
  config: RequestConfig;
  onChange: (config: RequestConfig) => void;
  onSend: () => void;
  loading: boolean;
}

const METHODS: HttpMethod[] = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];
type Section = 'params' | 'headers' | 'body';

export function RequestBuilder({ config, onChange, onSend, loading }: RequestBuilderProps) {
  const [open, setOpen] = useState<Section | null>(null);

  const supportsBody = config.method === 'POST' || config.method === 'PUT' || config.method === 'PATCH';
  const urlValid = !config.url.trim() || isValidUrl(config.url);
  const bodyValid = !supportsBody || !config.body.trim() || isValidJson(config.body);

  const update = (patch: Partial<RequestConfig>) => onChange({ ...config, ...patch });

  const updateRow = (field: 'params' | 'headers', id: string, patch: Partial<KeyValueItem>) =>
    update({ [field]: config[field].map(r => (r.id === id ? { ...r, ...patch } : r)) });

  const addRow = (field: 'params' | 'headers') =>
    update({ [field]: [...config[field], { id: generateId(), key: '', value: '', enabled: true }] });

  const removeRow = (field: 'params' | 'headers', id: string) =>
    update({ [field]: config[field].filter(r => r.id !== id) });

  const toggle = (s: Section) => setOpen(prev => (prev === s ? null : s));

  const sections: { id: Section; label: string; icon: typeof Code2; count: number }[] = [
    { id: 'params', label: 'Parameters', icon: SlidersHorizontal, count: config.params.filter(p => p.enabled && p.key.trim()).length },
    { id: 'headers', label: 'Headers', icon: ListFilter, count: config.headers.filter(h => h.enabled && h.key.trim()).length },
    { id: 'body', label: 'Request Body', icon: Code2, count: supportsBody && config.body.trim() ? 1 : 0 }
  ];

  return (
    <section className="bg-[#111622] border border-[#232B3E] rounded-2xl p-4 sm:p-5 space-y-3">
      <h3 className="text-sm font-semibold text-slate-100">Request Builder</h3>

      {/* Method + URL + Send */}
      <div className="flex flex-col sm:flex-row gap-2">
        <select
          value={config.method}
          onChange={e => update({ method: e.target.value as HttpMethod })}
          aria-label="HTTP Method"
          className={`px-3 py-2.5 bg-[#0B0E14] border border-[#232B3E] rounded-lg font-mono text-sm font-semibold focus:outline-none focus:border-sky-500/60 cursor-pointer ${getMethodColor(config.method)}`}
        >
          {METHODS.map(m => (
            <option key={m} value={m} className="bg-[#111622] text-slate-100">
              {m}
            </option>
          ))}
        </select>

        <input
          type="text"
          value={config.url}
          onChange={e => update({ url: e.target.value })}
          onKeyDown={e => {
            if (e.key === 'Enter' && !loading && config.url.trim() && urlValid && bodyValid) onSend();
          }}
          placeholder="Enter API URL, e.g. http://localhost:3001/api/users"
          className={`flex-1 px-3.5 py-2.5 bg-[#0B0E14] border rounded-lg text-sm font-mono text-slate-100 placeholder-slate-500 focus:outline-none ${
            urlValid ? 'border-[#232B3E] focus:border-sky-500/60' : 'border-rose-500/60'
          }`}
        />

        <button
          type="button"
          onClick={onSend}
          disabled={loading || !config.url.trim() || !urlValid || !bodyValid}
          className="px-5 py-2.5 bg-sky-600 hover:bg-sky-500 disabled:bg-sky-600/40 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg flex items-center justify-center gap-2 shrink-0 cursor-pointer"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          <span>{loading ? 'Sending...' : 'Send Request'}</span>
        </button>
      </div>

      {!urlValid && <p className="text-xs text-rose-300">Enter a valid http:// or https:// URL.</p>}

      {/* Expandable sections */}
      <div className="border border-[#232B3E] rounded-lg overflow-hidden bg-[#0E131E]">
        {sections.map(sec => {
          const Icon = sec.icon;
          const isOpen = open === sec.id;
          return (
            <div key={sec.id} className="border-b border-[#232B3E] last:border-b-0">
              <button
                type="button"
                onClick={() => toggle(sec.id)}
                className="w-full px-3.5 py-2.5 flex items-center justify-between text-sm text-slate-300 hover:bg-[#141A29] cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Icon className="w-4 h-4 text-slate-400" />
                  <span>{sec.label}</span>
                  {sec.count > 0 && (
                    <span className="px-1.5 py-0.2 rounded bg-[#0B0E14] text-sky-300 font-mono text-[10px]">{sec.count}</span>
                  )}
                </span>
                <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
              </button>

              {isOpen && (
                <div className="px-3.5 pb-3.5 pt-1 space-y-2">
                  {(sec.id === 'params' || sec.id === 'headers') && (
                    <>
                      {config[sec.id].map(row => (
                        <div key={row.id} className="grid grid-cols-12 gap-2 items-center">
                          <input
                            type="checkbox"
                            checked={row.enabled}
                            onChange={e => updateRow(sec.id as 'params' | 'headers', row.id, { enabled: e.target.checked })}
                            className="col-span-1 h-4 w-4 rounded border-slate-600 bg-[#0B0E14] text-sky-500 cursor-pointer"
                          />
                          <input
                            type="text"
                            value={row.key}
                            onChange={e => updateRow(sec.id as 'params' | 'headers', row.id, { key: e.target.value })}
                            placeholder={sec.id === 'params' ? 'Parameter name' : 'Header name'}
                            className="col-span-5 px-3 py-1.5 bg-[#0B0E14] border border-[#232B3E] rounded-md text-xs font-mono text-sky-200 placeholder-slate-600 focus:outline-none focus:border-sky-500/60"
                          />
                          <input
                            type="text"
                            value={row.value}
                            onChange={e => updateRow(sec.id as 'params' | 'headers', row.id, { value: e.target.value })}
                            placeholder="Value"
                            className="col-span-5 px-3 py-1.5 bg-[#0B0E14] border border-[#232B3E] rounded-md text-xs font-mono text-emerald-200 placeholder-slate-600 focus:outline-none focus:border-sky-500/60"
                          />
                          <button
                            type="button"
                            onClick={() => removeRow(sec.id as 'params' | 'headers', row.id)}
                            className="col-span-1 flex justify-center p-1.5 text-slate-500 hover:text-rose-400 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => addRow(sec.id as 'params' | 'headers')}
                        className="px-2.5 py-1 text-xs font-medium text-sky-300 bg-sky-500/10 border border-sky-500/25 rounded-md flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add {sec.id === 'params' ? 'Parameter' : 'Header'}</span>
                      </button>
                    </>
                  )}

                  {sec.id === 'body' && (
                    <>
                      <p className="text-xs text-slate-500">
                        {supportsBody ? 'Data sent to the server as JSON.' : `${config.method} requests usually do not send a body.`}
                      </p>
                      <textarea
                        value={config.body}
                        onChange={e => update({ body: e.target.value })}
                        disabled={!supportsBody}
                        rows={5}
                        spellCheck={false}
                        placeholder='{"name": "Alice", "email": "alice@example.com"}'
                        className="w-full px-3.5 py-2.5 bg-[#0B0E14] border border-[#232B3E] rounded-lg text-xs font-mono text-slate-100 placeholder-slate-600 focus:outline-none focus:border-sky-500/60 disabled:opacity-50"
                      />
                      {supportsBody && config.body.trim() && !bodyValid && (
                        <p className="text-xs text-rose-300">Invalid JSON syntax.</p>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}