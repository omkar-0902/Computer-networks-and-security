import React, { useState } from 'react';
import { BookOpen, Search, FileCode2, ShieldCheck, ArrowLeftRight } from 'lucide-react';
import { LEARNING_TOPICS } from '../utils/learning';

function renderInlineBold(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="text-slate-100 font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

function renderFormattedContent(content: string) {
  const blocks = content.split('\n\n');

  return blocks.map((block, bIdx) => {
    const lines = block.split('\n').filter(l => l.trim().length > 0);

    // Markdown table block
    if (lines.length >= 2 && lines[0].trim().startsWith('|') && lines[1].includes('---')) {
      const parseRow = (row: string) =>
        row
          .split('|')
          .map(cell => cell.trim())
          .filter((_, idx, arr) => idx !== 0 && idx !== arr.length - 1);

      const headers = parseRow(lines[0]);
      const rows = lines.slice(2).map(parseRow);

      return (
        <div key={bIdx} className="overflow-x-auto border border-[#232B3E] rounded-lg bg-[#0B0E14]">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#232B3E] bg-[#141A29]">
                {headers.map((h, i) => (
                  <th key={i} className="px-3.5 py-2.5 font-semibold text-slate-200">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E2638]">
              {rows.map((cells, rIdx) => (
                <tr key={rIdx} className="hover:bg-[#141A29]/60">
                  {cells.map((cell, cIdx) => (
                    <td key={cIdx} className="px-3.5 py-2.5 text-slate-300">
                      {renderInlineBold(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    // Bullet or numbered list
    const isList = lines.every(l => l.trim().startsWith('- ') || /^\d+\.\s/.test(l.trim()));
    if (isList) {
      return (
        <ul key={bIdx} className="space-y-1.5 pl-4 text-sm text-slate-300 list-disc">
          {lines.map((line, lIdx) => (
            <li key={lIdx} className="leading-relaxed">
              {renderInlineBold(line.replace(/^(-\s|\d+\.\s)/, ''))}
            </li>
          ))}
        </ul>
      );
    }

    // Mixed heading + list block
    if (lines.length > 1 && lines.slice(1).every(l => l.trim().startsWith('- ') || /^\d+\.\s/.test(l.trim()))) {
      return (
        <div key={bIdx} className="space-y-2">
          <p className="text-sm font-medium text-slate-200">{renderInlineBold(lines[0])}</p>
          <ul className="space-y-1.5 pl-4 text-sm text-slate-300 list-disc">
            {lines.slice(1).map((line, lIdx) => (
              <li key={lIdx} className="leading-relaxed">
                {renderInlineBold(line.replace(/^(-\s|\d+\.\s)/, ''))}
              </li>
            ))}
          </ul>
        </div>
      );
    }

    return (
      <p key={bIdx} className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
        {renderInlineBold(block)}
      </p>
    );
  });
}

export function LearningMode() {
  const [selectedId, setSelectedId] = useState<string>(LEARNING_TOPICS[0].id);
  const [search, setSearch] = useState('');

  const filteredTopics = LEARNING_TOPICS.filter(
    topic =>
      topic.title.toLowerCase().includes(search.toLowerCase()) ||
      topic.content.toLowerCase().includes(search.toLowerCase())
  );

  const activeTopic =
    filteredTopics.find(t => t.id === selectedId) ||
    filteredTopics[0] ||
    LEARNING_TOPICS[0];

  const activeNumber = LEARNING_TOPICS.findIndex(t => t.id === activeTopic.id) + 1;

  return (
    <div className="grid lg:grid-cols-12 gap-5">
      {/* Topic Index Sidebar */}
      <aside className="lg:col-span-4 bg-[#111622] border border-[#232B3E] rounded-xl overflow-hidden flex flex-col">
        <div className="px-4 py-3.5 border-b border-[#232B3E] bg-[#141A29] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-sky-400" />
            <h2 className="text-sm font-semibold text-slate-100">HTTP Learning Guide</h2>
          </div>
          <span className="text-[11px] font-mono text-slate-400 bg-[#0B0E14] px-2 py-0.5 rounded border border-[#232B3E]">
            {LEARNING_TOPICS.length} Topics
          </span>
        </div>

        <div className="p-3 border-b border-[#232B3E]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search concepts..."
              className="w-full pl-8 pr-3 py-1.5 bg-[#0B0E14] border border-[#232B3E] rounded-lg text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500/60"
            />
          </div>
        </div>

        <div className="p-2 space-y-1 max-h-[540px] overflow-y-auto scrollbar-thin">
          {filteredTopics.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-8">No topics match "{search}"</p>
          ) : (
            filteredTopics.map(topic => {
              const idx = LEARNING_TOPICS.findIndex(t => t.id === topic.id) + 1;
              const isSelected = activeTopic.id === topic.id;
              return (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => setSelectedId(topic.id)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg border transition-colors flex items-start gap-2.5 cursor-pointer ${
                    isSelected
                      ? 'bg-sky-500/10 border-sky-500/35 text-sky-100'
                      : 'bg-transparent border-transparent text-slate-300 hover:bg-[#161D2E]'
                  }`}
                >
                  <span className="text-[11px] font-mono text-slate-500 mt-0.5 w-5 shrink-0">
                    {String(idx).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-medium">{topic.title}</div>
                    <div className="text-[11px] text-slate-500 truncate mt-0.5">{topic.summary}</div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>

      {/* Topic Reading Pane */}
      <article className="lg:col-span-8 bg-[#111622] border border-[#232B3E] rounded-xl overflow-hidden flex flex-col">
        <div className="px-6 py-4 border-b border-[#232B3E] bg-[#141A29] flex items-center justify-between">
          <div>
            <span className="text-xs font-mono text-sky-400">
              Topic {activeNumber} of {LEARNING_TOPICS.length}
            </span>
            <h3 className="text-lg font-semibold text-slate-100 mt-0.5">{activeTopic.title}</h3>
          </div>
        </div>

        <div className="p-6 space-y-5 max-w-3xl">
          <div className="space-y-4">{renderFormattedContent(activeTopic.content)}</div>

          {/* Visual Mini-Diagram for HTTP vs HTTPS or Request/Response */}
          {activeTopic.id === 'what-is-http' && (
            <div className="bg-[#0B0E14] border border-[#1E2638] rounded-xl p-4">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-300 mb-3">
                <ArrowLeftRight className="w-4 h-4 text-sky-400" />
                <span>HTTP Request-Response Exchange Diagram</span>
              </div>
              <div className="grid grid-cols-3 items-center gap-2 text-center text-xs font-mono">
                <div className="p-3 rounded-lg bg-[#111622] border border-sky-500/30 text-sky-200">
                  Client (Browser)
                </div>
                <div className="space-y-1.5 text-[11px]">
                  <div className="text-sky-300">── GET /api/users ──&gt;</div>
                  <div className="text-emerald-300">&lt;── 200 OK (JSON) ──</div>
                </div>
                <div className="p-3 rounded-lg bg-[#111622] border border-teal-500/30 text-teal-200">
                  Server (Express)
                </div>
              </div>
            </div>
          )}

          {activeTopic.id === 'http-vs-https' && (
            <div className="bg-[#0B0E14] border border-[#1E2638] rounded-xl p-4">
              <div className="flex items-center gap-2 text-xs font-medium text-emerald-300 mb-2">
                <ShieldCheck className="w-4 h-4" />
                <span>TLS Security Layer</span>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                <span className="px-2.5 py-1 rounded bg-[#141A29] border border-[#232B3E] text-slate-200">
                  HTTP Message
                </span>
                <span className="text-slate-500">+</span>
                <span className="px-2.5 py-1 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-300">
                  TLS 1.3 Encryption &amp; Certificate
                </span>
                <span className="text-slate-500">=</span>
                <span className="px-2.5 py-1 rounded bg-sky-500/10 border border-sky-500/30 text-sky-200">
                  HTTPS (Port 443)
                </span>
              </div>
            </div>
          )}

          {activeTopic.example && (
            <div className="border border-[#232B3E] rounded-xl overflow-hidden bg-[#0B0E14]">
              <div className="px-4 py-2 border-b border-[#232B3E] bg-[#141A29] flex items-center gap-2 text-xs text-slate-300 font-medium">
                <FileCode2 className="w-3.5 h-3.5 text-teal-400" />
                <span>Protocol Example</span>
              </div>
              <pre className="p-4 text-xs font-mono text-emerald-300 overflow-x-auto leading-relaxed">
                {activeTopic.example}
              </pre>
            </div>
          )}
        </div>
      </article>
    </div>
  );
}
