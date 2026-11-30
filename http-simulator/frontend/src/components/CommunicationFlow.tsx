import {
  Monitor,
  ArrowRightLeft,
  Server,
  ArrowDownToLine,
  CheckCircle2,
  AlertCircle,
  type LucideIcon
} from 'lucide-react';

export type Phase =
  | 'idle'
  | 'client-send'
  | 'request-travel'
  | 'server-process'
  | 'response-travel'
  | 'client-receive'
  | 'error';

interface CommunicationFlowProps {
  phase: Phase;
  method: string;
  status?: number;
}

interface NodeDef {
  id: string;
  label: string;
  icon: LucideIcon;
  desc: string;
}

const NODES: NodeDef[] = [
  { id: 'client-send', label: 'Client', icon: Monitor, desc: 'Your application is preparing the request.' },
  { id: 'request-travel', label: 'HTTP Request', icon: ArrowRightLeft, desc: 'Sending your request to the server.' },
  { id: 'server-process', label: 'Server', icon: Server, desc: 'The server is processing your request.' },
  { id: 'response-travel', label: 'HTTP Response', icon: ArrowDownToLine, desc: 'The server has returned a response.' },
  { id: 'client-receive', label: 'Client', icon: CheckCircle2, desc: 'Response received successfully.' }
];

export function CommunicationFlow({ phase, method, status }: CommunicationFlowProps) {
  const activeIndex = NODES.findIndex(n => n.id === phase);
  const isError = phase === 'error';
  const inFlight = phase === 'request-travel';
  const returning = phase === 'response-travel';

  const activeDesc = isError
    ? 'The request failed. Check the URL and that the server is running.'
    : activeIndex >= 0
      ? NODES[activeIndex].desc
      : 'Your application and the server communicate using HTTP requests and responses.';

  return (
    <section className="bg-[#111622] border border-[#232B3E] rounded-2xl p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-slate-100">Client–Server Communication</h3>
        <span className="text-[11px] font-mono text-slate-500">
          {method}
          {status ? ` · ${status}` : ''}
        </span>
      </div>

      {/* Track */}
      <div className="relative">
        <div className="flex items-center justify-between gap-1">
          {NODES.map((node, i) => {
            const Icon = node.icon;
            const active = i === activeIndex;
            const done =
              activeIndex >= 0 && i < activeIndex && !isError;
            return (
              <div key={`${node.id}-${i}`} className="flex-1 flex flex-col items-center gap-2 min-w-0">
                <div
                  className={`w-11 h-11 rounded-xl border flex items-center justify-center transition-all duration-300 ${
                    isError && (i === 2 || i === 4)
                      ? 'bg-rose-500/15 border-rose-500/50 text-rose-300'
                      : active
                        ? 'bg-sky-500/20 border-sky-400/60 text-sky-200 scale-110 shadow-[0_0_0_4px_rgba(56,189,248,0.08)]'
                        : done
                          ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300'
                          : 'bg-[#0B0E14] border-[#232B3E] text-slate-500'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span
                  className={`text-[11px] font-medium text-center truncate max-w-full ${
                    active ? 'text-slate-100' : 'text-slate-500'
                  }`}
                >
                  {node.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Moving packet overlay (only while a real request is in flight / returning) */}
        {(inFlight || returning) && (
          <div className="pointer-events-none absolute inset-x-0 top-5 h-11">
            <span
              className="absolute top-1/2 w-3.5 h-3.5 rounded-full bg-sky-400 shadow-[0_0_12px_2px_rgba(56,189,248,0.7)]"
              style={{
                animation: `${returning ? 'packet-left' : 'packet-right'} 1.1s linear infinite`
              }}
            />
          </div>
        )}
      </div>

      {/* Stage description */}
      <div
        className={`mt-4 flex items-center gap-2 text-xs rounded-lg px-3 py-2 border ${
          isError
            ? 'bg-rose-500/10 border-rose-500/25 text-rose-200'
            : activeIndex >= 0
              ? 'bg-sky-500/10 border-sky-500/25 text-sky-100'
              : 'bg-[#0B0E14] border-[#1E2638] text-slate-400'
        }`}
      >
        {isError ? <AlertCircle className="w-4 h-4 shrink-0" /> : <ArrowRightLeft className="w-4 h-4 shrink-0" />}
        <span>{activeDesc}</span>
      </div>
    </section>
  );
}