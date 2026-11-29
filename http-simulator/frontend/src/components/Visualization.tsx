import {
  Monitor,
  Server,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  Activity,
  Loader2
} from 'lucide-react';
import type { VisualizationStage, VisualizationSummary } from '../types';
import { getMethodColor, getStatusBadgeClasses, getStatusExplanation, getUrlPath } from '../utils/helpers';

interface VisualizationProps {
  stages: VisualizationStage[];
  summary: VisualizationSummary;
  isAnimating: boolean;
}

export function Visualization({ stages, summary, isAnimating }: VisualizationProps) {
  const { phase, method, url, status, statusText, responseTime, errorMessage } = summary;
  const path = url ? getUrlPath(url) : '/api/users';
  const activeMethod = method || 'GET';

  const clientHighlighted = phase === 'client-send' || phase === 'client-receive';
  const serverHighlighted = phase === 'server-process';
  const requestTravelling = phase === 'request-travel';
  const responseTravelling = phase === 'response-travel';
  const isComplete = phase === 'client-receive';
  const isError = phase === 'error';

  const stepDetails: Record<string, { title: string; detail: string }> = {
    'client-send': {
      title: '1. Client Creates the Request',
      detail:
        phase === 'idle'
          ? 'Browser builds the HTTP request (method, URL, headers, and JSON body if POST/PUT).'
          : `Browser built a ${activeMethod} request targeting ${path} with HTTP/1.1 headers.`
    },
    'request-travel': {
      title: '2. Request Travels to the Server',
      detail:
        phase === 'idle'
          ? 'The HTTP request travels over the network to the Express server on port 3001.'
          : `Sending ${activeMethod} ${path} across localhost to the Express server.`
    },
    'server-process': {
      title: '3. Server Receives & Processes Request',
      detail:
        phase === 'idle'
          ? 'Express parses the request, runs middleware, and reads/updates in-memory data.'
          : `Express received ${activeMethod} ${path}, ran route logic, and prepared the result.`
    },
    'response-travel': {
      title: '4. Server Sends Response Back',
      detail:
        status !== undefined
          ? `Server replied with ${status} ${statusText || ''} and sent the headers + JSON body back.`
          : 'Server creates an HTTP status code, headers, and JSON body and sends them back.'
    },
    'client-receive': {
      title: '5. Client Displays the Response',
      detail:
        status !== undefined
          ? `Browser received ${status} ${statusText || ''} in ${responseTime ?? 0} ms. ${getStatusExplanation(status)}`
          : 'Browser receives the response and displays the status, headers, and formatted JSON.'
    }
  };

  return (
    <section className="bg-[#111622] border border-[#232B3E] rounded-xl overflow-hidden">
      <div className="px-5 py-3.5 border-b border-[#232B3E] flex items-center justify-between bg-[#141A29]">
        <div className="flex items-center gap-2.5">
          <Activity className={`w-4 h-4 ${isAnimating ? 'text-sky-400 animate-pulse' : 'text-teal-400'}`} />
          <h2 className="text-sm font-semibold text-slate-100 tracking-tight">
            2. Live Client ↔ Server Flow (What Is Happening)
          </h2>
        </div>
        {isComplete && status !== undefined && (
          <div className="flex items-center gap-2">
            <span className={`px-2 py-0.5 text-xs font-mono font-semibold rounded border ${getStatusBadgeClasses(status)}`}>
              {status} {statusText}
            </span>
            <span className="text-xs font-mono text-slate-400">{responseTime} ms</span>
          </div>
        )}
      </div>

      <div className="p-5 space-y-5">
        {/* CLIENT -> REQUEST -> SERVER -> RESPONSE -> CLIENT Diagram */}
        <div className="bg-[#0B0E14] border border-[#1E2638] rounded-xl p-4 sm:p-5">
          <div className="grid grid-cols-12 items-center gap-3">
            {/* CLIENT NODE */}
            <div className="col-span-4 sm:col-span-3">
              <div
                className={`rounded-xl border p-3.5 transition-all duration-300 ${
                  clientHighlighted
                    ? isComplete && status && status >= 400
                      ? 'bg-amber-500/10 border-amber-400/60'
                      : isComplete
                      ? 'bg-emerald-500/10 border-emerald-400/60'
                      : 'bg-sky-500/10 border-sky-400/60'
                    : isError
                    ? 'bg-rose-500/10 border-rose-500/40'
                    : 'bg-[#111622] border-[#232B3E]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center border ${
                      clientHighlighted
                        ? 'bg-sky-500/15 border-sky-400/40 text-sky-300'
                        : 'bg-[#181F2E] border-[#2A344B] text-slate-400'
                    }`}
                  >
                    <Monitor className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-100">CLIENT</div>
                    <div className="text-[11px] text-slate-400 truncate">Your Browser</div>
                  </div>
                </div>
                <div className="mt-2.5 pt-2 border-t border-[#1E2638] flex items-center justify-between text-[11px] font-mono">
                  <span className="text-slate-500">Status</span>
                  <span className="text-slate-300 truncate max-w-[90px]">
                    {phase === 'client-send'
                      ? 'Sending'
                      : phase === 'client-receive'
                      ? 'Done'
                      : phase === 'error'
                      ? 'Error'
                      : 'Ready'}
                  </span>
                </div>
              </div>
            </div>

            {/* NETWORK WIRE & ANIMATED PACKETS */}
            <div className="col-span-4 sm:col-span-6 flex flex-col items-center justify-center space-y-2">
              <div className="w-full flex items-center justify-between text-[11px] font-mono px-1">
                <span className={`flex items-center gap-1 ${requestTravelling ? 'text-sky-300 font-semibold' : 'text-slate-500'}`}>
                  <span>REQUEST</span>
                  <ArrowRight className="w-3 h-3" />
                </span>
                <span className={`flex items-center gap-1 ${responseTravelling ? 'text-emerald-300 font-semibold' : 'text-slate-500'}`}>
                  <ArrowLeft className="w-3 h-3" />
                  <span>RESPONSE</span>
                </span>
              </div>

              <div className="relative w-full h-12 flex items-center">
                <div className="w-full h-0.5 bg-[#232B3E] rounded-full relative overflow-hidden">
                  {requestTravelling && (
                    <div className="absolute inset-0 bg-gradient-to-r from-sky-500/20 via-sky-400 to-sky-500/20" />
                  )}
                  {responseTravelling && (
                    <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/20 via-emerald-400 to-emerald-500/20" />
                  )}
                  {isError && <div className="absolute inset-0 bg-rose-500/50" />}
                </div>

                {requestTravelling && (
                  <div className="absolute top-1/2 animate-packet-right z-10">
                    <div className={`px-2.5 py-1 rounded-md border text-[11px] font-mono font-semibold shadow-md whitespace-nowrap ${getMethodColor(activeMethod)}`}>
                      {activeMethod} {path}
                    </div>
                  </div>
                )}

                {responseTravelling && status !== undefined && (
                  <div className="absolute top-1/2 animate-packet-left z-10">
                    <div className={`px-2.5 py-1 rounded-md border text-[11px] font-mono font-semibold shadow-md whitespace-nowrap ${getStatusBadgeClasses(status)}`}>
                      {status} {statusText}
                    </div>
                  </div>
                )}

                {!requestTravelling && !responseTravelling && (
                  <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                    {isError ? (
                      <span className="px-2.5 py-1 rounded-md bg-rose-500/15 border border-rose-500/40 text-rose-300 text-[11px] font-mono flex items-center gap-1 whitespace-nowrap">
                        <AlertTriangle className="w-3 h-3" />
                        Connection Failed
                      </span>
                    ) : isComplete && status !== undefined ? (
                      <span className="px-2.5 py-1 rounded-md bg-[#141A29] border border-[#2A344B] text-slate-300 text-[11px] font-mono whitespace-nowrap">
                        Round Trip: {responseTime} ms
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded bg-[#111622] border border-[#232B3E] text-slate-500 text-[10px] font-mono whitespace-nowrap">
                        HTTP / TCP
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* SERVER NODE */}
            <div className="col-span-4 sm:col-span-3">
              <div
                className={`rounded-xl border p-3.5 transition-all duration-300 ${
                  serverHighlighted
                    ? 'bg-amber-500/10 border-amber-400/60'
                    : isComplete && status !== undefined
                    ? 'bg-[#141C2B] border-teal-500/40'
                    : 'bg-[#111622] border-[#232B3E]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center border ${
                      serverHighlighted
                        ? 'bg-amber-500/15 border-amber-400/40 text-amber-300'
                        : 'bg-[#181F2E] border-[#2A344B] text-slate-400'
                    }`}
                  >
                    <Server className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-100">SERVER</div>
                    <div className="text-[11px] text-slate-400 truncate">Express (:3001)</div>
                  </div>
                </div>
                <div className="mt-2.5 pt-2 border-t border-[#1E2638] flex items-center justify-between text-[11px] font-mono">
                  <span className="text-slate-500">Status</span>
                  <span className="text-slate-300 truncate max-w-[90px]">
                    {serverHighlighted
                      ? 'Working'
                      : isComplete && status
                      ? `Sent ${status}`
                      : 'Listening'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Network Error Banner */}
        {isError && (
          <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
            <div className="font-semibold mb-0.5">Connection Failed</div>
            <p>{errorMessage || 'Could not reach the Express backend server at http://localhost:3001.'}</p>
          </div>
        )}

        {/* Clear Step-by-Step Explanation */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-300">
              Step-by-Step Explanation
            </span>
            <span className="text-[11px] text-slate-500">
              {phase === 'idle'
                ? 'Click Send Request to watch each step run'
                : isAnimating
                ? 'Running live request...'
                : isComplete
                ? 'Completed'
                : 'Stopped on error'}
            </span>
          </div>

          <div className="divide-y divide-[#1E2638] border border-[#1E2638] rounded-xl bg-[#0E131E] overflow-hidden">
            {stages.map((stage, index) => {
              const info = stepDetails[stage.id];
              return (
                <div
                  key={stage.id}
                  className={`px-4 py-2.5 flex items-start gap-3 transition-colors ${
                    stage.isActive
                      ? 'bg-sky-500/10'
                      : stage.isCompleted
                      ? 'bg-emerald-500/[0.03]'
                      : ''
                  }`}
                >
                  <div className="mt-0.5 shrink-0">
                    {stage.isCompleted ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : stage.isActive ? (
                      <Loader2 className="w-4 h-4 text-sky-400 animate-spin" />
                    ) : (
                      <span className="w-4 h-4 rounded-full border border-[#2F3B57] text-[10px] font-mono text-slate-500 flex items-center justify-center">
                        {index + 1}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div
                      className={`text-xs font-medium ${
                        stage.isActive
                          ? 'text-sky-200'
                          : stage.isCompleted
                          ? 'text-slate-100'
                          : 'text-slate-400'
                      }`}
                    >
                      {info.title}
                    </div>
                    <p
                      className={`text-[11px] mt-0.5 leading-relaxed ${
                        stage.isActive || stage.isCompleted ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {info.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
