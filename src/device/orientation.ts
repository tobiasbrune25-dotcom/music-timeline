// Schwellen an einer Stelle (Spec §5); am Gerät zu prüfen.
export const DOWN_Z = -8, DOWN_MS = 700, UP_Z = -3, UP_MS = 200;

/** Liefert genau einmal true, wenn die Lage stabil erreicht ist. 'up' erst, nachdem 'down' gesehen wurde. */
export function flipDetector(target: 'down' | 'up') {
  let since: number | null = null, fired = false, wasDown = target === 'down';
  return (z: number, time: number): boolean => {
    if (z < DOWN_Z) wasDown = true;
    const hit = target === 'down' ? z < DOWN_Z : wasDown && z > UP_Z;
    if (!hit) { since = null; return false; }
    since ??= time;
    if (fired || time - since < (target === 'down' ? DOWN_MS : UP_MS)) return false;
    return (fired = true);
  };
}

export function onMotion(handler: (z: number, time: number) => void): () => void {
  const listener = (e: DeviceMotionEvent) => {
    const z = e.accelerationIncludingGravity?.z;
    if (z != null) handler(z, performance.now());
  };
  window.addEventListener('devicemotion', listener);
  return () => window.removeEventListener('devicemotion', listener);
}

/** false, wenn der Browser die Sensorfreigabe verweigert. */
export async function requestMotion(): Promise<boolean> {
  const api = (window as any).DeviceMotionEvent;
  if (!api) return false;
  try { return !api.requestPermission || (await api.requestPermission()) === 'granted'; } catch { return false; }
}
