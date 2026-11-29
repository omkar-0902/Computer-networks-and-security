import { useState } from 'react';
import { Clock, Trash2, Search, Eye, RotateCcw } from 'lucide-react';
import type { HistoryEntry, RequestData } from '../types';
import { formatBytes, formatTimestamp, getMethodColor, getStatusBadgeClasses } from '../utils/helpers';

interface RequestHistoryProps {
  history: HistoryEntry[];
  onSelect: (entry: HistoryEntry) => void;
  onReplay?: (request: RequestData) => void;
  onClear: () => void;
  selectedId: string | null;
}

export function RequestHistory({
  history,
  onSelect,
  onReplay,
  onClear,
  selectedId
}: RequestHistoryProps) {
  const [filter, setFilter] = useState<'all' | 'success' | 'client-error' | 'server-error'>('all');
  const [search, setSearch] = useState('');

  const filteredHistory = history.filter(entry => {
    if (search) {
      const q = search.toLowerCase();
      if (
        !entry.request.url.toLowerCase().includes(q) &&
        !entry.request.method.toLowerCase().includes(q)
      ) {
        return false;
      }
    }

    if (filter !== 'all') {
      if (entry.response) {
        const s = entry.response.status;
        if (filter === 'success' && (s < 200 || s >= 300)) return false;
        if (filter === 'client-error' && (s < 400 || s >= 500)) return false;
        if (filter === 'server-error' && s < 500) return false;
      } else if (entry.error) {
        if (filter !== 'server-error') return false;
      }
    }

    return true;
  });

  return (
    <section className="bg-[#111622] border border-[#232B3E] rounded-xl overflow-hidden">
      <div className="px-5 py-3.5 border-b border-[#232B3E] flex flex-wrap items-center justify-between gap-3 bg-[#141A29]">
        <div className="flex items-center gap-2.5">
          <Clock className="w-4 h-4 text-sky-400" />
          <h2 className="text-sm font-semibold text-slate-100">Request History</h2>
          <span className="px-2 py-0.5 text-[11px] font-mono rounded bg-[#0B0E14] text-slate-400 border border-[#232B3E]">
            {history.length}
          </span>
        </div>

        {history.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="px-2.5 py-1 text-xs font-medium text-slate-400 bg-[#181F2E] border border-[#2A344B] rounded-md hover:text-rose-300 hover:border-rose-500/40 transition-colors flex items-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear History</span>
          </button>
        )}
      </div>

      <div className="p-5 space-y-4">
        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Filter by URL or HTTP method..."
              className="w-full pl-9 pr-3.5 py-2 bg-[#0B0E14] border border-[#232B3E] rounded-lg text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500/60"
            />
          </div>
          <select
            value={filter}
            onChange={e => setFilter(e.target.value as typeof filter)}
            className="px-3 py-2 bg-[#0B0E14] border border-[#232B3E] rounded-lg text-xs text-slate-200 focus:outline-none focus:border-sky-500/60"
          >
            <option value="all">All Statuses</option>
            <option value="success">2xx Success</option>
            <option value="client-error">4xx Client Errors</option>
            <option value="server-error">5xx / Network Errors</option>
          </select>
        </div>

        {/* History List */}
        {filteredHistory.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-[#232B3E] rounded-xl bg-[#0B0E14]/50">
            <Clock className="w-8 h-8 mx-auto mb-2.5 text-slate-600" />
            <p className="text-sm font-medium text-slate-300">No matching requests</p>
            <p className="text-xs text-slate-500 mt-1">
              {history.length === 0
                ? 'Requests you send in the Simulator will be recorded here.'
                : 'Try adjusting your search or status filter.'}
            </p>
          </div>
        ) : (
          <div className="space-y-2 max-h-[540px] overflow-y-auto scrollbar-thin pr-1">
            {filteredHistory.map(entry => {
              const isSelected = selectedId === entry.id;
              return (
                <div
                  key={entry.id}
                  className={`p-3.5 rounded-lg border transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    isSelected
                      ? 'bg-sky-500/10 border-sky-500/40'
                      : 'bg-[#0E131E] border-[#1E2638] hover:border-[#2F3B57]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelect(entry)}
                    className="flex items-start sm:items-center gap-3 text-left flex-1 min-w-0 cursor-pointer"
                  >
                    <span className={`px-2 py-0.5 text-[11px] font-mono font-semibold rounded border shrink-0 ${getMethodColor(entry.request.method)}`}>
                      {entry.request.method}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-mono text-slate-100 truncate">{entry.request.url}</p>
                      <div className="flex flex-wrap items-center gap-2.5 mt-1.5 text-[11px] text-slate-400 font-mono">
                        {entry.response ? (
                          <span className={`px-1.5 py-0.2 rounded border ${getStatusBadgeClasses(entry.response.status)}`}>
                            {entry.response.status} {entry.response.statusText}
                          </span>
                        ) : (
                          <span className="px-1.5 py-0.2 rounded border bg-rose-500/15 text-rose-300 border-rose-500/30">
                            Network Error
                          </span>
                        )}
                        <span>{entry.response ? `${entry.response.responseTime} ms` : '—'}</span>
                        <span>{entry.response ? formatBytes(entry.response.size) : '0 B'}</span>
                        <span className="text-slate-500">
                          {formatTimestamp(new Date(entry.timestamp))}
                        </span>
                      </div>
                    </div>
                  </button>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onSelect(entry)}
                      className="px-2.5 py-1 text-xs font-medium text-slate-300 bg-[#181F2E] border border-[#2A344B] rounded-md hover:text-white flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Inspect</span>
                    </button>
                    {onReplay && (
                      <button
                        type="button"
                        onClick={() => onReplay(entry.request)}
                        className="px-2.5 py-1 text-xs font-medium text-sky-300 bg-sky-500/10 border border-sky-500/25 rounded-md hover:bg-sky-500/20 flex items-center gap-1"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Replay</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
