import { useState } from 'react';
import { Wifi, Clock, HardDrive, XCircle, Loader2 } from 'lucide-react';
import type { ResponseData } from '../types';
import { formatBytes, formatJson, getStatusBgColor, getStatusColor, statusTextLabel } from '../utils/helpers';

interface ResponsePanelProps {
  response: ResponseData | null;
  error: string | null;
  loading: boolean;
}

export function ResponsePanel({ response, error, loading }: ResponsePanelProps) {
  const [view, setView] = useState<'formatted' | 'raw'>('formatted');

  return (
    <section className="bg-[#111622] border border-[#232B3E] rounded-2xl overflow-hidden flex flex-col min-h-[300px]">
      <div className="px-5 py-3 border-b border-[#232B3E] flex items-center gap-2 bg-[#141A29]">
        <Wifi className="w-4 h-4 text-sky-400" />
        <h3 className="text-sm font-semibold text-slate-100">Server Response</h3>
      </div>

      {loading && !response ? (
        <div className="flex-1 flex flex-col items-center justify-center p-10 text-center">
          <Loader2 className="w-7 h-7 text-sky-400 animate-spin mb-3" />
          <p className="text-sm text-slate-300">Waiting for the server...</p>
        </div>
      ) : error && !response ? (
        <div className="p-5">
          <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-4 flex items-start gap-2.5">
            <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-rose-300">Request Failed</p>
              <p className="text-xs text-slate-300 mt-1 break-words">{error}</p>
            </div>
          </div>
        </div>
      ) : !response ? (
        <div className="flex-1 flex flex-col items-center justify-center p-10 text-center">
          <p className="text-sm font-medium text-slate-300">No response yet</p>
          <p className="text-xs text-slate-500 mt-1 max-w-sm">
            Enter an API URL and click <span className="text-slate-300">Send Request</span> to see the real server response here.
          </p>
        </div>
      ) : (
        <>
          <div className="px-5 py-3 border-b border-[#232B3E] flex flex-wrap items-center gap-3 bg-[#0E131E]">
            <span className={`px-2.5 py-1 rounded-md border font-mono text-xs font-semibold ${getStatusBgColor(response.status)} ${getStatusColor(response.status)}`}>
              {response.status} {response.statusText}
            </span>
            <span className="text-[11px] text-slate-400">{statusTextLabel(response.status)}</span>
            <span className="flex items-center gap-1 text-xs font-mono text-slate-300">
              <Clock className="w-3.5 h-3.5 text-sky-400" />
              {response.responseTime} ms
            </span>
            <span className="flex items-center gap-1 text-xs font-mono text-slate-300">
              <HardDrive className="w-3.5 h-3.5 text-teal-400" />
              {formatBytes(response.size)}
            </span>
          </div>

          <div className="px-4 py-2 border-b border-[#232B3E] flex items-center gap-1">
            {(['formatted', 'raw'] as const).map(v => (
              <button
                key={v}
                type="button"
                onClick={() => setView(v)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                  view === v ? 'bg-[#1D2538] text-slate-100 border border-[#2F3B57]' : 'text-slate-400 border border-transparent'
                }`}
              >
                {v === 'formatted' ? 'Formatted Data' : 'Raw Response'}
              </button>
            ))}
          </div>

          <div className="p-4 bg-[#0B0E14] max-h-[360px] overflow-auto scrollbar-thin">
            {view === 'formatted' ? (
              <pre className="text-xs font-mono text-slate-200 whitespace-pre-wrap break-words leading-relaxed">
                {formatJson(response.body) || '(empty response body)'}
              </pre>
            ) : (
              <pre className="text-xs font-mono text-slate-300 whitespace-pre-wrap break-all leading-relaxed">
                {response.body || '(empty response body)'}
              </pre>
            )}
          </div>
        </>
      )}
    </section>
  );
}