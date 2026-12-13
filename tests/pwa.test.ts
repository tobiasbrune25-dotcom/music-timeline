import { describe, it, expect } from 'vitest';
import raw from '../public/manifest.webmanifest?raw';

describe('Web App Manifest (NFR-005)', () => {
  const m = JSON.parse(raw);
  it('enthält die Pflichtangaben für die Installation unter Android', () => {
    expect(m.name).toBeTruthy();
    expect(m.short_name).toBeTruthy();
    expect(m.start_url).toBe('./');
    expect(m.display).toBe('standalone');
  });
  it('hat Icons in 192 und 512 px', () => {
    const sizes = m.icons.map((i: { sizes: string }) => i.sizes);
    expect(sizes).toEqual(expect.arrayContaining(['192x192', '512x512']));
  });
});
