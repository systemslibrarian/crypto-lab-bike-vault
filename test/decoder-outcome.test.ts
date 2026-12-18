import { describe, expect, it } from 'vitest';
import { describeDecoderOutcome, type DecoderVizData } from '../src/decoderviz';

const zeroResidual: DecoderVizData = {
  r: 1,
  initialSyndromeWeight: 0,
  trace: [],
  syndromeIsZero: true,
  exactError: false,
  errorWeight: 2,
};

describe('decoder verdict', () => {
  it('reports failure for a different error even when all parity checks pass', () => {
    const verdict = describeDecoderOutcome(zeroResidual);
    expect(verdict.recovered).toBe(false);
    expect(verdict.text).toContain('the recovered error differs');
  });

  it('reports exact recovery only when the candidate matches and parity checks pass', () => {
    expect(describeDecoderOutcome({ ...zeroResidual, exactError: true }).recovered).toBe(true);
    const verdict = describeDecoderOutcome({ ...zeroResidual, exactError: true, syndromeIsZero: false });
    expect(verdict.recovered).toBe(false);
    expect(verdict.text).toContain('unsatisfied parity checks');
  });
});
