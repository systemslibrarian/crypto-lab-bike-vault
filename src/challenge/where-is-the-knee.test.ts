import { describe, expect, it } from 'vitest'

import fixture from '../../python/fixtures/runs.json'
import { BLOCKS, createWhereIsTheKneeGame, CURVE, drawRuns, kindOf, KINDS, readRun, runRun, type Kind, type Run } from './where-is-the-knee'

/** Runs with answers worked out by hand. The Python kit reproduces the same file. */
const byHand = fixture.games.map(({ runs }) => runs.map((one) => ({ ...one, kind: one.kind as Kind })))

/** A student's program, written again here from the rules of the game: look up t * 587 / r in the curve. */
const judge = ({ r, t }: Run, ignoresTheBlockSize = false): Kind => {
  const same = ignoresTheBlockSize ? t : (t * 587) / r
  const after = CURVE.find((point) => point.t >= same)
  if (!after) return 'saturation'
  const before = [...CURVE].reverse().find((point) => point.t <= same)
  if (!before) return 'floor'
  const part = after.t === before.t ? 0 : (same - before.t) / (after.t - before.t)
  return kindOf(100 * (before.failure_rate + (after.failure_rate - before.failure_rate) * part))
}

describe('Where is the knee Challenge', () => {
  it('reproduces every run that was worked out by hand, with the real decoder', () => {
    expect(byHand.flat()).toHaveLength(12)
    for (const one of byHand.flat()) {
      expect((one.t * 587) / one.r, one.why).toBeCloseTo(one.same_at_587, 0)
      expect(runRun(one).answer, one.why).toBe(one.kind)
      expect(readRun(one).right, one.why).toBe(one.kind)
      expect(judge(one), one.why).toBe(one.kind)
    }
  }, 60_000)

  it('gives the program the runs and the measured curve, and nothing about the outcome', async () => {
    const runs = byHand[0]!.map(({ r, t }) => ({ r, t }))
    expect(await createWhereIsTheKneeGame(runs).oracles.info!(null)).toEqual({
      decodes: 100, knee: [15, 85], row_weight: 14, runs, measured: { r: 587, curve: [...CURVE] },
    })
  })

  it('is won in fresh games by scaling with the block size, and never by reading the curve as it is', async () => {
    for (let trial = 0; trial < 3; trial += 1) {
      const runs = drawRuns()
      const game = createWhereIsTheKneeGame(runs)
      expect(await game.finish(game.parseResult(runs.map((one) => judge(one))))).toMatchObject({ won: true, title: 'All 6 predictions are right' })
      const careless = createWhereIsTheKneeGame(runs)
      const lost = await careless.finish(careless.parseResult(runs.map((one) => judge(one, true))))
      expect(lost.won).toBe(false)
      expect(lost.detail).toMatch(/^Your program predicted "(floor|knee|saturation)"\. With r = \d+ and t = \d+, \d+ of 100 decodes failed, so this run is (on the|in) \w+\. A check holds \d\.\d\d errors on average\./)
    }
  }, 60_000)

  it('draws all 540 lists of answers, uses each block size once, and all three careless rules fail every time', () => {
    const lists = new Set<string>()
    for (let draw = 0; draw < 9000; draw += 1) {
      const runs = drawRuns()
      const readings = runs.map(readRun)
      const right = readings.map((one) => one.right)
      expect(runs.map((one) => judge(one))).toEqual(right)
      expect(new Set(right).size).toBe(KINDS.length)
      expect(runs.map((one) => one.r).sort()).toEqual([...BLOCKS].sort())
      for (const rule of ['blockSizeIgnored', 'wrongWayRound', 'squareRoot'] as const) {
        expect(readings.map((one) => one.careless[rule]), rule).not.toEqual(right)
      }
      lists.add(right.join())
    }
    // Some list is missing after 9,000 draws with a chance of about 1 in 30,000.
    expect(lists.size).toBe(540)
  }, 60_000)

  it('names the three parts of the waterfall by the number of failures', () => {
    expect([0, 14, 15, 85, 86, 100].map(kindOf)).toEqual(['floor', 'floor', 'knee', 'knee', 'saturation', 'saturation'])
  })
})
