let lock: { release(): Promise<void> } | null = null;

export async function keepAwake(): Promise<void> {
  try { lock = await navigator.wakeLock.request('screen'); } catch { /* nicht verfügbar */ }
}

export function allowSleep(): void {
  lock?.release().catch(() => {});
  lock = null;
}
