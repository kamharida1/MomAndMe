/** Dev-only logging — stripped from production user-visible paths. */
export function devWarn(tag: string, ...args: unknown[]): void {
  if (__DEV__) {
    console.warn(tag, ...args);
  }
}

export function devError(tag: string, ...args: unknown[]): void {
  if (__DEV__) {
    console.error(tag, ...args);
  }
}
