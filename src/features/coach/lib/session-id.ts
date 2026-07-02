const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isRemoteSessionId(id: string): boolean {
  return UUID_RE.test(id);
}

export function resolveCoachChildId(childId?: string): string | undefined {
  if (!childId || childId.startsWith('demo-')) return undefined;
  return UUID_RE.test(childId) ? childId : undefined;
}
