import { FlaskConical } from 'lucide-react';
import type { HttpMethod } from '../types';
import { getMethodColor } from '../utils/helpers';

export interface ExampleDef {
  id: string;
  method: HttpMethod;
  url: string;
  body: string;
  label: string;
  description: string;
}

const BASE = 'http://localhost:3001';

export const EXAMPLES: ExampleDef[] = [
  { id: 'get', method: 'GET', url: `${BASE}/api/users`, body: '', label: 'Get All Customers', description: 'Retrieve customer information from the server.' },
  { id: 'post', method: 'POST', url: `${BASE}/api/users`, body: '{"name": "Jordan Lee", "email": "jordan@example.com"}', label: 'Register Customer', description: 'Register a new customer with the server.' },
  { id: 'put', method: 'PUT', url: `${BASE}/api/users/1`, body: '{"name": "Alice Cooper", "email": "alice.cooper@example.com"}', description: '', label: 'Update Customer', },
  { id: 'patch', method: 'PATCH', url: `${BASE}/api/users/2`, body: '{"role": "admin"}', label: 'Update Customer Role', description: 'Partially update an existing customer.' },
  { id: 'delete', method: 'DELETE', url: `${BASE}/api/users/3`, body: '', label: 'Delete Customer', description: 'Remove a customer from the server.' },
  { id: 'health', method: 'GET', url: `${BASE}/api/health`, body: '', label: 'Check Server Status', description: 'Verify the backend server is available.' },
  { id: '404', method: 'GET', url: `${BASE}/api/not-found`, body: '', label: 'Invalid URL (404)', description: 'Request a missing resource to see a 404 response.' },
  { id: '500', method: 'GET', url: `${BASE}/api/error`, body: '', label: 'Server Error (500)', description: 'Trigger a server error to see a 500 response.' }
];

interface ExamplesProps {
  onPick: (ex: ExampleDef) => void;
  activeId: string | null;
  compact?: boolean;
}

export function Examples({ onPick, activeId, compact = false }: ExamplesProps) {
  return (
    <section className="bg-[#111622] border border-[#232B3E] rounded-xl">
      <div className="px-4 py-3 border-b border-[#232B3E] flex items-center gap-2">
        <FlaskConical className="w-4 h-4 text-sky-400" />
        <h3 className="text-sm font-semibold text-slate-100">Quick Examples</h3>
        <span className="text-[11px] text-slate-500 ml-1 hidden sm:inline">Load a request, then click Send Request</span>
      </div>
      <div className={`p-3 grid gap-2 ${compact ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3'}`}>
        {EXAMPLES.map(ex => {
          const active = activeId === ex.id;
          return (
            <button
              key={ex.id}
              type="button"
              onClick={() => onPick(ex)}
              className={`text-left px-3 py-2.5 rounded-lg border transition-colors cursor-pointer ${
                active
                  ? 'bg-sky-500/10 border-sky-500/40'
                  : 'bg-[#0E131E] border-[#1E2638] hover:border-[#2F3B57] hover:bg-[#121826]'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className={`px-1.5 py-0.5 text-[10px] font-mono font-semibold rounded border ${getMethodColor(ex.method)}`}>
                  {ex.method}
                </span>
                <span className="text-xs font-medium text-slate-200 truncate">{ex.label}</span>
              </div>
              {ex.description && <p className="text-[11px] text-slate-500 mt-1 truncate">{ex.description}</p>}
            </button>
          );
        })}
      </div>
    </section>
  );
}