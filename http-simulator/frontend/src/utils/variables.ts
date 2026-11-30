export function interpolateVariables(
  input: string,
  variables: Record<string, string>
): string {
  if (!input) return input;
  return input.replace(/\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}/g, (match, varName: string) => {
    return Object.prototype.hasOwnProperty.call(variables, varName)
      ? variables[varName]
      : match;
  });
}

export function findUnresolvedVariables(input: string): string[] {
  const matches = input.match(/\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}/g);
  if (!matches) return [];
  return Array.from(new Set(matches.map(m => m.replace(/\{\{|\}\}/g, '').trim())));
}
