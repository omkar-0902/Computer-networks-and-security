import React from 'react';

interface JsonViewerProps {
  value: string;
  maxHeightClass?: string;
}

function highlightJsonLine(line: string): React.ReactNode {
  // Match JSON key, string value, number, boolean, null, or punctuation
  const tokenRegex = /("(?:\\.|[^"\\])*")(\s*:)?|(\btrue\b|\bfalse\b|\bnull\b)|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = tokenRegex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      parts.push(
        <span key={`p-${keyIdx++}`} className="text-slate-400">
          {line.slice(lastIndex, match.index)}
        </span>
      );
    }

    const [, strToken, colonSuffix, boolNullToken, numToken] = match;
    if (strToken !== undefined) {
      if (colonSuffix) {
        parts.push(
          <span key={`k-${keyIdx++}`} className="text-sky-300">
            {strToken}
          </span>
        );
        parts.push(
          <span key={`c-${keyIdx++}`} className="text-slate-400">
            {colonSuffix}
          </span>
        );
      } else {
        parts.push(
          <span key={`s-${keyIdx++}`} className="text-emerald-300">
            {strToken}
          </span>
        );
      }
    } else if (boolNullToken !== undefined) {
      parts.push(
        <span key={`b-${keyIdx++}`} className="text-amber-300">
          {boolNullToken}
        </span>
      );
    } else if (numToken !== undefined) {
      parts.push(
        <span key={`n-${keyIdx++}`} className="text-violet-300">
          {numToken}
        </span>
      );
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < line.length) {
    parts.push(
      <span key={`r-${keyIdx++}`} className="text-slate-400">
        {line.slice(lastIndex)}
      </span>
    );
  }

  return parts.length > 0 ? parts : line;
}

export function JsonViewer({ value, maxHeightClass = 'max-h-96' }: JsonViewerProps) {
  if (!value) {
    return (
      <div className="text-xs text-slate-500 font-mono italic py-2">
        (empty response body)
      </div>
    );
  }

  let formatted = value;
  let isJson = false;
  try {
    const parsed = JSON.parse(value);
    formatted = JSON.stringify(parsed, null, 2);
    isJson = true;
  } catch {
    isJson = false;
  }

  if (!isJson) {
    return (
      <pre className={`text-xs text-slate-200 font-mono whitespace-pre-wrap break-words overflow-y-auto scrollbar-thin ${maxHeightClass}`}>
        {value}
      </pre>
    );
  }

  const lines = formatted.split('\n');

  return (
    <pre className={`text-xs font-mono overflow-auto scrollbar-thin leading-relaxed ${maxHeightClass}`}>
      {lines.map((line, i) => (
        <div key={i} className="table-row">
          <span className="table-cell pr-4 text-right select-none text-slate-600 w-8">
            {i + 1}
          </span>
          <span className="table-cell whitespace-pre-wrap break-all">
            {highlightJsonLine(line)}
          </span>
        </div>
      ))}
    </pre>
  );
}
