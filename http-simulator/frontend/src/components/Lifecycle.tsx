import { useState, useRef, useEffect } from 'react';
import {
  Play,
  RotateCcw,
  StepForward,
  CheckCircle2,
  MousePointerClick,
  Send,
  Server,
  FileCheck2,
  ArrowLeft,
  Monitor,
  ChevronRight
} from 'lucide-react';

const LIFECYCLE_STEPS = [
  {
    id: 1,
    title: 'Client Creates an HTTP Request',
    icon: MousePointerClick,
    summary:
      'The browser or API client builds an HTTP request containing the method (GET, POST, PUT, DELETE), target URL, HTTP version, headers, and optional JSON body.',
    details: [
      'User triggers an action (clicks Send Request or submits a form)',
      'Client validates the URL format and constructs the Request Line (e.g., GET /api/users HTTP/1.1)',
      'Client attaches headers like Accept and Content-Type; browser adds Host and Origin'
    ]
  },
  {
    id: 2,
    title: 'Request Is Sent to the Server',
    icon: Send,
    summary:
      'After DNS resolution and establishing a TCP connection (3-way handshake), the formatted HTTP request bytes travel across the network to the server.',
    details: [
      'DNS maps hostname (or localhost) to an IP address',
      'TCP handshake (SYN → SYN-ACK → ACK) opens a reliable socket on port 3001',
      'Serialized HTTP request packets are transmitted to the server'
    ]
  },
  {
    id: 3,
    title: 'Server Receives and Processes the Request',
    icon: Server,
    summary:
      'The Express.js server listens on port 3001, parses the incoming request line, headers, and JSON body, runs middleware, and executes the matching route handler.',
    details: [
      'CORS and logging middleware inspect headers and attach X-Request-Id',
      'express.json() parses JSON body (returning 400 Bad Request if syntax is invalid)',
      'Route handler reads or modifies the in-memory dataset'
    ]
  },
  {
    id: 4,
    title: 'Server Generates an HTTP Response',
    icon: FileCheck2,
    summary:
      'Based on the processing outcome, the server selects an HTTP status code (200, 201, 400, 404, 500), attaches response headers, and serializes the response body.',
    details: [
      'Status line constructed (e.g., HTTP/1.1 201 Created)',
      'Response headers added: Content-Type, Content-Length, X-Request-Id, CORS headers',
      'JSON payload serialized into the response body'
    ]
  },
  {
    id: 5,
    title: 'Response Is Transmitted to the Client',
    icon: ArrowLeft,
    summary:
      'The HTTP response travels back across the open TCP connection from the Express server to the waiting client browser.',
    details: [
      'Server writes response bytes to the TCP socket',
      'TCP ensures ordered, reliable packet delivery back to the client',
      'Server logs method, path, status code, and processing duration'
    ]
  },
  {
    id: 6,
    title: 'Client Displays the Received Information',
    icon: Monitor,
    summary:
      'The browser resolves the fetch() Promise, reads the status code, headers, and JSON body, and renders the response metrics and formatted output in the UI.',
    details: [
      'Browser enforces CORS rules before exposing response headers to JavaScript',
      'Simulator calculates total round-trip response time and byte size',
      'Response Viewer highlights the status class (2xx, 4xx, 5xx) and JSON payload'
    ]
  }
];

export function Lifecycle() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const timerRef = useRef<number | null>(null);

  const stopTimer = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => stopTimer, []);

  const playWalkthrough = () => {
    stopTimer();
    setIsPlaying(true);
    setActiveIndex(0);

    timerRef.current = window.setInterval(() => {
      setActiveIndex(prev => {
        if (prev >= LIFECYCLE_STEPS.length - 1) {
          stopTimer();
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1800);
  };

  const nextStep = () => {
    stopTimer();
    setIsPlaying(false);
    setActiveIndex(prev => Math.min(prev + 1, LIFECYCLE_STEPS.length - 1));
  };

  const reset = () => {
    stopTimer();
    setIsPlaying(false);
    setActiveIndex(0);
  };

  return (
    <section className="bg-[#111622] border border-[#232B3E] rounded-xl overflow-hidden">
      <div className="px-5 py-4 border-b border-[#232B3E] bg-[#141A29] flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">HTTP Request-Response Lifecycle</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Step-by-step breakdown of the 6 stages in every HTTP communication cycle
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={playWalkthrough}
            disabled={isPlaying}
            className="px-3.5 py-1.5 bg-sky-600 hover:bg-sky-500 disabled:bg-sky-600/40 text-white text-xs font-medium rounded-lg transition-colors flex items-center gap-1.5"
          >
            <Play className="w-3.5 h-3.5" />
            <span>{isPlaying ? 'Playing...' : 'Play Walkthrough'}</span>
          </button>
          <button
            type="button"
            onClick={nextStep}
            disabled={activeIndex >= LIFECYCLE_STEPS.length - 1}
            className="px-3 py-1.5 bg-[#181F2E] hover:bg-[#1E273B] border border-[#2A344B] text-slate-200 text-xs font-medium rounded-lg disabled:opacity-40 flex items-center gap-1.5"
          >
            <StepForward className="w-3.5 h-3.5" />
            <span>Next Step</span>
          </button>
          <button
            type="button"
            onClick={reset}
            className="px-3 py-1.5 bg-[#181F2E] hover:bg-[#1E273B] border border-[#2A344B] text-slate-300 text-xs font-medium rounded-lg flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      <div className="p-5 space-y-4">
        <div className="grid md:grid-cols-2 gap-4">
          {LIFECYCLE_STEPS.map((step, index) => {
            const Icon = step.icon;
            const isActive = index === activeIndex;
            const isCompleted = index < activeIndex;

            return (
              <div
                key={step.id}
                onClick={() => {
                  stopTimer();
                  setIsPlaying(false);
                  setActiveIndex(index);
                }}
                className={`p-4 rounded-xl border transition-all cursor-pointer ${
                  isActive
                    ? 'bg-sky-500/10 border-sky-500/50'
                    : isCompleted
                    ? 'bg-emerald-500/5 border-emerald-500/30'
                    : 'bg-[#0E131E] border-[#1E2638] hover:border-[#2F3B57]'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${
                      isActive
                        ? 'bg-sky-500/20 border-sky-400/50 text-sky-300'
                        : isCompleted
                        ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                        : 'bg-[#141A29] border-[#232B3E] text-slate-400'
                    }`}
                  >
                    {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-mono font-semibold text-sky-400">
                        STEP {step.id}
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-slate-100 mt-0.5">{step.title}</h3>
                    <p className="text-xs text-slate-300 leading-relaxed mt-1.5">{step.summary}</p>

                    <details
                      className="mt-3 group"
                      onClick={e => e.stopPropagation()}
                    >
                      <summary className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 hover:text-slate-200 cursor-pointer select-none">
                        <ChevronRight className="w-3.5 h-3.5 transition-transform group-open:rotate-90" />
                        <span>Technical details</span>
                      </summary>
                      <ul className="mt-2 space-y-1 pl-4 list-disc text-[11px] text-slate-400">
                        {step.details.map((d, i) => (
                          <li key={i}>{d}</li>
                        ))}
                      </ul>
                    </details>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
