type Child = Node | string;

/** Kleiner Elementbauer; Texte werden nie als HTML gelesen. */
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K, props: Partial<HTMLElementTagNameMap[K]> = {}, ...children: Child[]
): HTMLElementTagNameMap[K] {
  const el = Object.assign(document.createElement(tag), props);
  el.append(...children);
  return el;
}

export const button = (label: string, onclick: () => void, className = '') =>
  h('button', { type: 'button', textContent: label, onclick, className });

export const screen = (title: string, ...children: Child[]) =>
  document.getElementById('app')!.replaceChildren(h('h1', {}, title), ...children);
