declare const YT: any;

export function loadYouTubeApi(): void {
  if ((window as any).YT?.Player) return;
  document.getElementById('yt-api')?.remove();
  document.head.append(Object.assign(document.createElement('script'), { id: 'yt-api', src: 'https://www.youtube.com/iframe_api' }));
}

export const playerReady = (): boolean => navigator.onLine && !!(window as any).YT?.Player;

/** Erzeugt den sichtbaren Player; die Rückgabe entfernt ihn vollständig. */
export function createPlayer(box: HTMLElement, videoId: string, onError: () => void, onBlocked: () => void): () => void {
  const el = document.createElement('div');
  box.replaceChildren(el);
  let active = true;
  const player = new YT.Player(el, {
    // Erweiterter Datenschutzmodus: keine Cookies, daher keine personalisierte Werbung (Spec §6)
    host: 'https://www.youtube-nocookie.com',
    width: '100%', height: 220, videoId,
    playerVars: { autoplay: 1, playsinline: 1, origin: location.origin },
    events: {
      onReady: (e: any) => { if (active) e.target.playVideo(); },
      onError: () => { if (active) onError(); },
      onAutoplayBlocked: () => { if (active) onBlocked(); },
    },
  });
  return () => { active = false; player.destroy(); box.replaceChildren(); };
}
