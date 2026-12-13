import { describe, it, expect } from 'vitest';
import { flipDetector } from '../src/device/orientation';

describe('Lageerkennung', () => {
  it('erkennt Display unten erst nach 700 ms und nur einmal', () => {
    const d = flipDetector('down');
    expect([d(-9, 0), d(-9, 600), d(0, 650), d(-9, 700), d(-9, 1400), d(-9, 2000)])
      .toEqual([false, false, false, false, true, false]);
  });
  it('erkennt Zurückdrehen erst, nachdem das Display unten war', () => {
    const d = flipDetector('up');
    expect([d(9, 0), d(9, 500), d(-9, 600), d(0, 700), d(0, 900)])
      .toEqual([false, false, false, false, true]);
  });
});
