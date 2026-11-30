import { Clock, Trash2, RotateCcw } from 'lucide-react';
import type { HistoryItem } from '../lib/useHistory';
import { getMethodColor, getStatusColor } from '../utils/helpers';

interface RequestHistoryProps {
  history: HistoryItem[];
  onClear: () => void;
  onReplay: (item: HistoryItem) => void;
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });
}

export function RequestHistory({ history, onClear, onReplay }: RequestHistoryProps) {
  return (
    <section className="bg-[#111622] border border-[#232B3E] rounded-2xl overflow-hidden">
      <div className="px-5 py-3.5 border-b border-[#232B3E] flex items-center justify-between bg-[#141A29]">
        <div className="flex items-center gap-2.5">
          <Clock className="w-4 h-4 text-sky-400" />
          <h3 className="text-sm font-semibold text-slate-100">Request History</h3>
          <span className="px-2 py-0.5 text-[11px] font-mono rounded bg-[#0B0E14] text-slate-400 border border-[#232B3E]">
            {history.length}
          </span>
        </div>
        {history.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="px-2.5 py-1 text-xs font-medium text-slate-400 bg-[#181F2E] border border-[#2A344B] rounded-md hover:text-rose-300 flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="text-center py-12">
          <Clock className="w-8 h-8 mx-auto mb-2.5 text-slate-600" />
          <p className="text-sm font-medium text-slate-300">No requests yet</p>
          <p className="text-xs text-slate-500 mt-1">Requests you send will appear here.</p>
        </div>
      ) : (
        <div className="divide-y divide-[#1E2638] max-h-[420px] overflow-y-auto scrollbar-thin">
          {history.map(item => (
            <div key={item.id} className="px-5 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className={`px-2 py-0.5 text-[10px] font-mono font-semibold rounded border shrink-0 ${getMethodColor(item.method)}`}>
                  {item.method}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-mono text-slate-100 truncate">{item.url}</p>
                  <div className="flex items-center gap-2.5 mt-1 text-[11px] font-mono text-slate-400">
                    <span className={getStatusColor(item.status)}>{item.status || 'ERR'}</span>
                    <span>{item.responseTime} ms</span>
                    <span className="text-slate-500">{formatTime(item.timestamp)}</span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onReplay(item)}
                className="px-2.5 py-1 text-xs font-medium text-sky-300 bg-sky-500/10 border border-sky-500/25 rounded-md hover:bg-sky-500/20 flex items-center gap-1 shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Send Again</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}