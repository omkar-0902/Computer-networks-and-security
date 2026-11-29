import { useState } from 'react';
import {
  Copy,
  Check,
  Download,
  FileCode2,
  Clock,
  HardDrive,
  Calendar,
  Wifi,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ArrowUpRight
} from 'lucide-react';
import type { ResponseData } from '../types';
import {
  formatBytes,
  formatTimestamp,
  getStatusColor,
  getStatusBgColor,
  getStatusExplanation
} from '../utils/helpers';
import { JsonViewer } from './JsonViewer';

interface ResponseViewerProps {
  response: ResponseData | null;
  error: string | null;
  isLoading: boolean;
  onOpenInspector?: () => void;
}

export function ResponseViewer({
  response,
  error,
  isLoading,
  onOpenInspector
}: ResponseViewerProps) {
  const [activeTab, setActiveTab] = useState<'body' | 'headers'>('body');
  const [copied, setCopied] = useState(false);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  if (isLoading) {
    return (
      <section className="bg-[#111622] border border-[#232B3E] rounded-xl overflow-hidden h-full flex flex-col">
        <div className="px-5 py-3.5 border-b border-[#232B3E] flex items-center gap-2.5 bg-[#141A29]">
          <Wifi className="w-4 h-4 text-sky-400 animate-pulse" />
          <h2 className="text-sm font-semibold text-slate-100 tracking-tight">3. Server Response</h2>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center p-10 text-center min-h-[360px]">
          <div className="w-10 h-10 border-2 border-sky-500/25 border-t-sky-400 rounded-full animate-spin mb-4" />
          <p className="text-sm font-medium text-slate-200">Awaiting Express Server Response...</p>
          <p className="text-xs text-slate-500 mt-1">
            HTTP request is in transit over localhost
          </p>
        </div>
      </section>
    );
  }

  if (error && !response) {
    return (
      <section className="bg-[#111622] border border-[#232B3E] rounded-xl overflow-hidden h-full flex flex-col">
        <div className="px-5 py-3.5 border-b border-[#232B3E] flex items-center gap-2.5 bg-[#141A29]">
          <XCircle className="w-4 h-4 text-rose-400" />
          <h2 className="text-sm font-semibold text-slate-100 tracking-tight">3. Server Response</h2>
        </div>
        <div className="p-5 flex-1">
          <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-4 space-y-2">
            <div className="flex items-center gap-2 text-rose-300 font-semibold text-sm">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>Request Failed (No HTTP Response)</span>
            </div>
            <p className="text-xs text-slate-200 leading-relaxed">{error}</p>
            <div className="pt-2 border-t border-rose-500/20 text-[11px] text-slate-400">
              Verify the Express backend is running on <code className="text-slate-200">http://localhost:3001</code> via <code className="text-slate-200">npm start</code> inside <code className="text-slate-200">backend/</code>.
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (!response) {
    return (
      <section className="bg-[#111622] border border-[#232B3E] rounded-xl overflow-hidden h-full flex flex-col">
        <div className="px-5 py-3.5 border-b border-[#232B3E] flex items-center gap-2.5 bg-[#141A29]">
          <FileCode2 className="w-4 h-4 text-slate-400" />
          <h2 className="text-sm font-semibold text-slate-100 tracking-tight">3. Server Response</h2>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center p-10 text-center min-h-[360px]">
          <div className="w-12 h-12 rounded-xl bg-[#181F2E] border border-[#232B3E] flex items-center justify-center mb-3">
            <Wifi className="w-5 h-5 text-slate-500" />
          </div>
          <p className="text-sm font-medium text-slate-300">No response captured yet</p>
          <p className="text-xs text-slate-500 mt-1 max-w-xs">
            Send a request from the builder or pick a demonstration to inspect the live server response.
          </p>
        </div>
      </section>
    );
  }

  const { status, statusText, headers, body, responseTime, size, timestamp } = response;
  const headerEntries = Object.entries(headers);
  const isSuccess = status >= 200 && status < 300;
  const isClientError = status >= 400 && status < 500;

  return (
    <section className="bg-[#111622] border border-[#232B3E] rounded-xl overflow-hidden flex flex-col h-full">
      {/* Header */}
      <div className="px-5 py-3.5 border-b border-[#232B3E] flex flex-wrap items-center justify-between gap-2 bg-[#141A29]">
        <div className="flex items-center gap-2.5">
          {isSuccess ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          ) : isClientError ? (
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          ) : (
            <XCircle className="w-4 h-4 text-rose-400" />
          )}
          <h2 className="text-sm font-semibold text-slate-100 tracking-tight">3. Server Response</h2>
        </div>

        <div className="flex items-center gap-1.5">
          {onOpenInspector && (
            <button
              type="button"
              onClick={onOpenInspector}
              className="px-2.5 py-1 text-xs font-medium text-sky-300 bg-sky-500/10 border border-sky-500/25 rounded-md hover:bg-sky-500/20 transition-colors flex items-center gap-1"
            >
              <span>Inspect</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => handleCopy(body || JSON.stringify(headers, null, 2))}
            className="px-2.5 py-1 text-xs font-medium text-slate-300 bg-[#181F2E] border border-[#2A344B] rounded-md hover:text-white transition-colors flex items-center gap-1"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              const blob = new Blob(
                [JSON.stringify({ status, statusText, headers, body }, null, 2)],
                { type: 'application/json' }
              );
              const downloadUrl = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = downloadUrl;
              a.download = `http-response-${status}-${Date.now()}.json`;
              a.click();
              URL.revokeObjectURL(downloadUrl);
            }}
            className="p-1.5 text-slate-400 bg-[#181F2E] border border-[#2A344B] rounded-md hover:text-white transition-colors"
            title="Download response JSON"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="p-5 space-y-4 flex-1 flex flex-col min-h-0">
        {/* Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className={`p-3 rounded-lg border ${getStatusBgColor(status)}`}>
            <span className="text-[11px] text-slate-400 block">Status</span>
            <div className={`font-mono text-base font-bold mt-0.5 ${getStatusColor(status)}`}>
              {status}
            </div>
            <span className="text-[11px] text-slate-300 truncate block">{statusText}</span>
          </div>

          <div className="p-3 rounded-lg border border-[#232B3E] bg-[#0E131E]">
            <span className="text-[11px] text-slate-400 block">Latency</span>
            <div className="flex items-center gap-1.5 mt-1 font-mono text-sm font-semibold text-slate-100">
              <Clock className="w-3.5 h-3.5 text-sky-400" />
              <span>{responseTime} ms</span>
            </div>
          </div>

          <div className="p-3 rounded-lg border border-[#232B3E] bg-[#0E131E]">
            <span className="text-[11px] text-slate-400 block">Size</span>
            <div className="flex items-center gap-1.5 mt-1 font-mono text-sm font-semibold text-slate-100">
              <HardDrive className="w-3.5 h-3.5 text-teal-400" />
              <span>{formatBytes(size)}</span>
            </div>
          </div>

          <div className="p-3 rounded-lg border border-[#232B3E] bg-[#0E131E]">
            <span className="text-[11px] text-slate-400 block">Received</span>
            <div className="flex items-center gap-1.5 mt-1 font-mono text-[11px] text-slate-200">
              <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{formatTimestamp(new Date(timestamp))}</span>
            </div>
          </div>
        </div>

        {/* Status Code Educational Explanation */}
        <div className={`rounded-lg border px-3.5 py-2.5 text-xs leading-relaxed ${getStatusBgColor(status)}`}>
          <span className={`font-medium ${getStatusColor(status)}`}>
            {getStatusExplanation(status)}
          </span>
        </div>

        {/* Body / Headers Switcher */}
        <div className="border border-[#232B3E] rounded-lg overflow-hidden bg-[#0B0E14] flex-1 flex flex-col min-h-0">
          <div className="flex items-center justify-between px-3 py-2 border-b border-[#232B3E] bg-[#141A29]">
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => setActiveTab('body')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                  activeTab === 'body'
                    ? 'bg-[#1D2538] text-slate-100 border border-[#2F3B57]'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                Response Body
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('headers')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors flex items-center gap-1.5 ${
                  activeTab === 'headers'
                    ? 'bg-[#1D2538] text-slate-100 border border-[#2F3B57]'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                <span>Response Headers</span>
                <span className="px-1.5 py-0.2 rounded bg-[#0B0E14] text-slate-400 font-mono text-[10px]">
                  {headerEntries.length}
                </span>
              </button>
            </div>
          </div>

          <div className="p-3.5 flex-1 overflow-auto scrollbar-thin">
            {activeTab === 'body' ? (
              <JsonViewer value={body} maxHeightClass="max-h-[380px]" />
            ) : headerEntries.length === 0 ? (
              <p className="text-xs text-slate-500 font-mono">No response headers exposed by CORS.</p>
            ) : (
              <div className="divide-y divide-[#1E2638]">
                {headerEntries.map(([key, value]) => (
                  <div key={key} className="py-2 first:pt-0 last:pb-0 grid grid-cols-12 gap-2 text-xs font-mono">
                    <span className="col-span-5 text-sky-300 break-all">{key}</span>
                    <span className="col-span-7 text-emerald-300 break-all">{value}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
