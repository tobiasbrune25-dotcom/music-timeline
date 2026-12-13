/**
 * Erzeugt den sichtbaren Player als einfaches iframe im erweiterten Datenschutzmodus (Spec §6).
 * Ohne IFrame-API gibt es keine Fehlermeldungen des Players. Die Rückgabe entfernt ihn vollständig.
 */
export function createPlayer(box: HTMLElement, videoId: string): () => void {
  const frame = Object.assign(document.createElement('iframe'), {
    title: 'Musik',
    src: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?autoplay=1&playsinline=1&rel=0`,
    allow: 'autoplay; encrypted-media; picture-in-picture',
    referrerPolicy: 'strict-origin-when-cross-origin',
  });
  frame.style.cssText = 'width:100%;height:220px;border:0';
  box.replaceChildren(frame);
  return () => box.replaceChildren();
}
