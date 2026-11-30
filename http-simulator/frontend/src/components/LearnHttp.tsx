import { BookOpen } from 'lucide-react';

const CONCEPTS = [
  { term: 'Client', desc: 'The application sending a request.' },
  { term: 'Server', desc: 'The computer that receives and processes the request.' },
  { term: 'HTTP', desc: 'The protocol used for communication between client and server.' },
  { term: 'Request', desc: 'A message sent by the client.' },
  { term: 'Response', desc: 'The message returned by the server.' },
  { term: 'Status Code', desc: 'A number indicating the result of a request (e.g. 200, 404, 500).' },
  { term: 'Headers', desc: 'Additional information sent with a request or response.' },
  { term: 'Request Body', desc: 'Data sent to the server (often JSON).' }
];

export function LearnHttp() {
  return (
    <section className="bg-[#111622] border border-[#232B3E] rounded-2xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <BookOpen className="w-4 h-4 text-sky-400" />
        <h3 className="text-sm font-semibold text-slate-100">Understand HTTP</h3>
      </div>
      <div className="grid sm:grid-cols-2 gap-2.5">
        {CONCEPTS.map(c => (
          <div key={c.term} className="bg-[#0E131E] border border-[#1E2638] rounded-lg px-3.5 py-2.5">
            <p className="text-xs font-semibold text-sky-200">{c.term}</p>
            <p className="text-xs text-slate-400 mt-0.5">{c.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}