export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function formatJson(json: string): string {
  try {
    return JSON.stringify(JSON.parse(json), null, 2);
  } catch {
    return json;
  }
}

export function isValidUrl(url: string): boolean {
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isValidJson(json: string): boolean {
  try {
    JSON.parse(json);
    return true;
  } catch {
    return false;
  }
}

export function formatBytes(bytes: number): string {
  if (!bytes) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

export function getMethodColor(method: string): string {
  switch (method.toUpperCase()) {
    case 'GET':
      return 'bg-sky-500/15 text-sky-300 border-sky-500/30';
    case 'POST':
      return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
    case 'PUT':
      return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
    case 'PATCH':
      return 'bg-violet-500/15 text-violet-300 border-violet-500/30';
    case 'DELETE':
      return 'bg-rose-500/15 text-rose-300 border-rose-500/30';
    default:
      return 'bg-slate-500/15 text-slate-300 border-slate-500/30';
  }
}

export function getStatusColor(status: number): string {
  if (status >= 200 && status < 300) return 'text-emerald-400';
  if (status >= 300 && status < 400) return 'text-sky-400';
  if (status >= 400 && status < 500) return 'text-amber-400';
  if (status >= 500) return 'text-rose-400';
  return 'text-slate-400';
}

export function getStatusBgColor(status: number): string {
  if (status >= 200 && status < 300) return 'bg-emerald-500/10 border-emerald-500/25';
  if (status >= 300 && status < 400) return 'bg-sky-500/10 border-sky-500/25';
  if (status >= 400 && status < 500) return 'bg-amber-500/10 border-amber-500/25';
  if (status >= 500) return 'bg-rose-500/10 border-rose-500/25';
  return 'bg-slate-500/10 border-slate-500/25';
}

export function statusTextLabel(status: number): string {
  if (status >= 200 && status < 300) return 'Success';
  if (status >= 300 && status < 400) return 'Redirection';
  if (status >= 400 && status < 500) return 'Client Error';
  if (status >= 500) return 'Server Error';
  return 'Unknown';
}