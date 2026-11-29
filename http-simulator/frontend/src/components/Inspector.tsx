import { useState } from 'react';
import {
  FileText,
  Globe,
  Server,
  Clock,
  HardDrive,
  Shield,
  Copy,
  Check,
  RotateCcw,
  AlertTriangle
} from 'lucide-react';
import type { InspectorData, RequestData } from '../types';
import {
  formatBytes,
  getMethodColor,
  getStatusBadgeClasses,
  getStatusExplanation,
  getUrlPath,
  isBrowserControlledHeader
} from '../utils/helpers';
import { JsonViewer } from './JsonViewer';

interface InspectorProps {
  data: InspectorData | null;
  onLoadIntoBuilder?: (request: RequestData) => void;
}

export function Inspector({ data, onLoadIntoBuilder }: InspectorProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copyText = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1500);
  };

  if (!data) {
    return (
      <section className="bg-[#111622] border border-[#232B3E] rounded-xl p-12 text-center">
        <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-[#181F2E] border border-[#232B3E] flex items-center justify-center">
          <FileText className="w-6 h-6 text-slate-500" />
        </div>
        <h2 className="text-base font-semibold text-slate-200">No HTTP Exchange Selected</h2>
        <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
          Execute a request in the Simulator or select an entry from History to inspect the exact HTTP request line, headers, and server response.
        </p>
      </section>
    );
  }

  const { request, response, error } = data;
  const requestPath = getUrlPath(request.url);
  const requestHeaders = Object.entries(request.headers);
  const responseHeaders = response ? Object.entries(response.headers) : [];

  let parsedHost = 'localhost:3001';
  try {
    parsedHost = new URL(request.url).host;
  } catch {
    // keep default
  }

  const rawRequestWire = [
    `${request.method} ${requestPath} ${request.httpVersion || 'HTTP/1.1'}`,
    `Host: ${parsedHost}`,
    ...requestHeaders.map(([k, v]) => `${k}: ${v}`),
    ...(request.body ? ['', request.body] : [])
  ].join('\n');

  const rawResponseWire = response
    ? [
        `HTTP/1.1 ${response.status} ${response.statusText}`,
        ...responseHeaders.map(([k, v]) => `${k}: ${v}`),
        ...(response.body ? ['', response.body] : [])
      ].join('\n')
    : '';

  return (
    <div className="space-y-5">
      {/* Top Action Bar */}
      <div className="bg-[#111622] border border-[#232B3E] rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className={`px-2.5 py-1 text-xs font-mono font-semibold rounded border ${getMethodColor(request.method)}`}>
            {request.method}
          </span>
          <code className="text-sm font-mono text-slate-200 truncate">{request.url}</code>
        </div>
        {onLoadIntoBuilder && (
          <button
            type="button"
            onClick={() =>
              onLoadIntoBuilder({
                method: request.method as RequestData['method'],
                url: request.url,
                headers: request.headers,
                body: request.body
              })
            }
            className="px-3 py-1.5 text-xs font-medium text-sky-300 bg-sky-500/10 border border-sky-500/30 rounded-lg hover:bg-sky-500/20 transition-colors flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Open in Request Builder</span>
          </button>
        )}
      </div>

      {/* Side-by-Side Request & Response */}
      <div className="grid lg:grid-cols-2 gap-5">
        {/* REQUEST COLUMN */}
        <section className="bg-[#111622] border border-[#232B3E] rounded-xl overflow-hidden flex flex-col">
          <div className="px-5 py-3.5 border-b border-[#232B3E] flex items-center justify-between bg-[#141A29]">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-sky-400" />
              <h3 className="text-sm font-semibold text-slate-100">HTTP Request</h3>
            </div>
            <button
              type="button"
              onClick={() => copyText('req-wire', rawRequestWire)}
              className="px-2.5 py-1 text-xs text-slate-300 bg-[#181F2E] border border-[#2A344B] rounded-md hover:text-white flex items-center gap-1"
            >
              {copiedKey === 'req-wire' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              <span>Copy Raw</span>
            </button>
          </div>

          <div className="p-5 space-y-4">
            {/* Request Line */}
            <div className="bg-[#0B0E14] border border-[#1E2638] rounded-lg p-3.5">
              <span className="text-[11px] text-slate-500 block mb-1">Request Line</span>
              <code className="text-xs font-mono text-sky-300 break-all">
                {request.method} {requestPath} {request.httpVersion || 'HTTP/1.1'}
              </code>
            </div>

            {/* Client-Configured Headers */}
            <div>
              <h4 className="text-xs font-semibold text-slate-300 mb-2">
                Request Headers Configured by Client ({requestHeaders.length})
              </h4>
              <div className="bg-[#0B0E14] border border-[#1E2638] rounded-lg p-3">
                {requestHeaders.length === 0 ? (
                  <p className="text-xs text-slate-500 font-mono">
                    No custom headers set (browser defaults only).
                  </p>
                ) : (
                  <div className="divide-y divide-[#1E2638]">
                    {requestHeaders.map(([key, value]) => (
                      <div key={key} className="py-1.5 first:pt-0 last:pb-0 flex items-start justify-between gap-3 text-xs font-mono">
                        <span className="text-sky-300 flex items-center gap-1.5 shrink-0">
                          {key}
                          {isBrowserControlledHeader(key) && (
                            <span title="Controlled by browser">
                              <Shield className="w-3 h-3 text-amber-400" />
                            </span>
                          )}
                        </span>
                        <span className="text-emerald-300 break-all text-right">{value}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Browser-Controlled Headers Notice */}
            <div className="bg-[#0E131E] border border-[#232B3E] rounded-lg p-3.5 text-xs space-y-1.5">
              <div className="flex items-center gap-2 font-medium text-amber-300">
                <Shield className="w-3.5 h-3.5 shrink-0" />
                <span>Browser-Managed Headers (Forbidden Header Names)</span>
              </div>
              <p className="text-slate-400 leading-relaxed">
                For security and protocol integrity, browsers automatically attach and manage{' '}
                <code className="text-slate-200">Host</code>, <code className="text-slate-200">Origin</code>,{' '}
                <code className="text-slate-200">User-Agent</code>, <code className="text-slate-200">Connection</code>, and{' '}
                <code className="text-slate-200">Content-Length</code> via the Fetch API. JavaScript cannot read or spoof those wire values directly.
              </p>
            </div>

            {/* Request Body */}
            <div>
              <h4 className="text-xs font-semibold text-slate-300 mb-2">Request Body</h4>
              <div className="bg-[#0B0E14] border border-[#1E2638] rounded-lg p-3">
                {request.body ? (
                  <JsonViewer value={request.body} maxHeightClass="max-h-64" />
                ) : (
                  <span className="text-xs text-slate-500 font-mono italic">(no request body)</span>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* RESPONSE COLUMN */}
        <section className="bg-[#111622] border border-[#232B3E] rounded-xl overflow-hidden flex flex-col">
          <div className="px-5 py-3.5 border-b border-[#232B3E] flex items-center justify-between bg-[#141A29]">
            <div className="flex items-center gap-2">
              <Server className="w-4 h-4 text-teal-400" />
              <h3 className="text-sm font-semibold text-slate-100">HTTP Response</h3>
            </div>
            {response && (
              <button
                type="button"
                onClick={() => copyText('res-wire', rawResponseWire)}
                className="px-2.5 py-1 text-xs text-slate-300 bg-[#181F2E] border border-[#2A344B] rounded-md hover:text-white flex items-center gap-1"
              >
                {copiedKey === 'res-wire' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>Copy Raw</span>
              </button>
            )}
          </div>

          {!response ? (
            <div className="p-5">
              <div className="bg-rose-500/10 border border-rose-500/30 rounded-lg p-4 space-y-2">
                <div className="flex items-center gap-2 text-rose-300 text-sm font-medium">
                  <AlertTriangle className="w-4 h-4" />
                  <span>No Response Received</span>
                </div>
                <p className="text-xs text-slate-300">{error || 'The request failed before receiving an HTTP response.'}</p>
              </div>
            </div>
          ) : (
            <div className="p-5 space-y-4">
              {/* Status & Metrics */}
              <div className="grid grid-cols-3 gap-2.5">
                <div className="bg-[#0B0E14] border border-[#1E2638] rounded-lg p-3">
                  <span className="text-[11px] text-slate-500 block">Status</span>
                  <span className={`inline-block mt-1 px-2 py-0.5 text-xs font-mono font-semibold rounded border ${getStatusBadgeClasses(response.status)}`}>
                    {response.status} {response.statusText}
                  </span>
                </div>
                <div className="bg-[#0B0E14] border border-[#1E2638] rounded-lg p-3">
                  <span className="text-[11px] text-slate-500 block">Response Time</span>
                  <div className="flex items-center gap-1.5 mt-1 font-mono text-sm font-semibold text-slate-100">
                    <Clock className="w-3.5 h-3.5 text-sky-400" />
                    <span>{response.responseTime} ms</span>
                  </div>
                </div>
                <div className="bg-[#0B0E14] border border-[#1E2638] rounded-lg p-3">
                  <span className="text-[11px] text-slate-500 block">Payload Size</span>
                  <div className="flex items-center gap-1.5 mt-1 font-mono text-sm font-semibold text-slate-100">
                    <HardDrive className="w-3.5 h-3.5 text-teal-400" />
                    <span>{formatBytes(response.size)}</span>
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-300 bg-[#0E131E] border border-[#1E2638] rounded-lg px-3.5 py-2.5">
                {getStatusExplanation(response.status)}
              </p>

              {/* Response Headers */}
              <div>
                <h4 className="text-xs font-semibold text-slate-300 mb-2">
                  Response Headers Readable via CORS ({responseHeaders.length})
                </h4>
                <div className="bg-[#0B0E14] border border-[#1E2638] rounded-lg p-3 max-h-48 overflow-y-auto scrollbar-thin">
                  {responseHeaders.length === 0 ? (
                    <p className="text-xs text-slate-500 font-mono">No response headers available.</p>
                  ) : (
                    <div className="divide-y divide-[#1E2638]">
                      {responseHeaders.map(([key, value]) => (
                        <div key={key} className="py-1.5 first:pt-0 last:pb-0 flex items-start justify-between gap-3 text-xs font-mono">
                          <span className="text-sky-300 shrink-0">{key}</span>
                          <span className="text-emerald-300 break-all text-right">{value}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Response Body */}
              <div>
                <h4 className="text-xs font-semibold text-slate-300 mb-2">Response Body</h4>
                <div className="bg-[#0B0E14] border border-[#1E2638] rounded-lg p-3">
                  <JsonViewer value={response.body} maxHeightClass="max-h-72" />
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
