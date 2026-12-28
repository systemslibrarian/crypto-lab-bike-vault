/**
 * Challenge game: say where each batch of decodes ends up on the waterfall.
 *
 * Every game has six runs, each with its own block size r and error weight t. The student sees the
 * failure rates that the page's decoder has at r = 587 and predicts for each run whether it is on the
 * floor, on the knee or in saturation. Then the lab plants 100 fresh errors for each run and lets its
 * own Black-Gray-Flip decoder look for them.
 */
import type { StudentGame } from 'crypto-lab-hidden-bit/experiments'

import { SIM_HALF_W, SIM_R, SIM_W, decodeTrial, randomSparsePoly } from '../bike'
import { createScenarioGame, pick, shuffled, type Outcome, type ScenarioRules } from './scenario-game'

export const KINDS = ['floor', 'knee', 'saturation'] as const
export type Kind = (typeof KINDS)[number]

/** Every game uses each of these block sizes once. They are prime, as BIKE asks. */
export const BLOCKS = [293, 353, 419, 479, 541, 653] as const
/** Planted errors in each run, each with a fresh private key. */
export const DECODES = 100
/** A run is on the knee when 15 to 85 of its decodes fail. */
export const KNEE = [15, 85] as const

/** The page's own decoder at r = 587, over 10,000 decodes with a fresh key for each one. */
export const CURVE = [
  { t: 13, failure_rate: 0.005 }, { t: 16, failure_rate: 0.017 }, { t: 19, failure_rate: 0.056 }, { t: 21, failure_rate: 0.13 },
  { t: 23, failure_rate: 0.29 }, { t: 25, failure_rate: 0.54 }, { t: 27, failure_rate: 0.8 }, { t: 29, failure_rate: 0.94 },
  { t: 31, failure_rate: 0.99 }, { t: 34, failure_rate: 1 },
] as const

/** Errors for each bit of a block, t / r. The gaps between the ranges keep luck out of the game. */
const RANGES: Record<Kind, readonly [number, number]> = { floor: [0.015, 0.0278], knee: [0.04, 0.0432], saturation: [0.055, 0.072] }

export interface Run {
  readonly r: number
  readonly t: number
}

const SHAPE = 'Each item is "floor", "knee" or "saturation".'

export const rules: ScenarioRules<Kind> = {
  exercise: 'where-is-the-knee',
  noun: 'run',
  shape: SHAPE,
  read(item, place) {
    const kind = KINDS.find((one) => one === item)
    if (!kind) throw new Error(`Item ${place} of your list is not one of the three words. ${SHAPE}`)
    return kind
  },
  agrees: (prediction, answer) => prediction === answer,
  say: (prediction) => `"${prediction}"`,
  toWire: (value) => value,
}

/** What a number of failures out of 100 is called. */
export const kindOf = (failures: number): Kind => (failures < KNEE[0] ? 'floor' : failures <= KNEE[1] ? 'knee' : 'saturation')

/** What the measured curve says about an error weight, with straight lines between its points. */
function onTheCurve(t: number): Kind {
  if (t <= CURVE[0].t) return 'floor'
  for (let place = 1; place < CURVE.length; place += 1) {
    const left = CURVE[place - 1]!
    const right = CURVE[place]!
    if (t <= right.t) {
      const part = (t - left.t) / (right.t - left.t)
      return kindOf(DECODES * (left.failure_rate + (right.failure_rate - left.failure_rate) * part))
    }
  }
  return 'saturation'
}

export interface Reading {
  readonly right: Kind
  readonly careless: {
    readonly blockSizeIgnored: Kind
    readonly wrongWayRound: Kind
    readonly squareRoot: Kind
  }
}

/** Think a run through on paper: the right answer, and three careless ones. */
export function readRun({ r, t }: Run): Reading {
  const share = SIM_R / r
  return {
    // The same number of errors in each check gives the same failure rate.
    right: onTheCurve(t * share),
    careless: { blockSizeIgnored: onTheCurve(t), wrongWayRound: onTheCurve(t / share), squareRoot: onTheCurve(t * Math.sqrt(share)) },
  }
}

/** All error weights that give this kind of run at this block size. */
export function weights(r: number, kind: Kind): number[] {
  const [low, high] = RANGES[kind]
  const all: number[] = []
  for (let t = Math.ceil(low * r); t <= high * r; t += 1) all.push(t)
  return all
}

/** Draw the answers first, then runs that have them and in which every careless rule is wrong somewhere. */
export function drawRuns(): Run[] {
  let kinds: Kind[] = []
  while (new Set(kinds).size < KINDS.length) kinds = BLOCKS.map(() => pick(KINDS))
  for (;;) {
    const runs = shuffled(BLOCKS).map((r, place): Run => ({ r, t: pick(weights(r, kinds[place]!)) }))
    const reading = runs.map(readRun)
    const names = Object.keys(reading[0]!.careless) as (keyof Reading['careless'])[]
    if (names.every((name) => reading.some((one) => one.careless[name] !== one.right))) return runs
  }
}

/* ---------- Running it ---------- */

const WHERE: Record<Kind, string> = { floor: 'on the floor', knee: 'on the knee', saturation: 'in saturation' }

/** Plant 100 fresh errors, each under a fresh private key, and count the decodes that fail. */
export function runRun(one: Run): Outcome<Kind> {
  const { r, t } = one
  let failures = 0
  for (let decode = 0; decode < DECODES; decode += 1) {
    const h0 = randomSparsePoly(r, SIM_HALF_W).poly
    const h1 = randomSparsePoly(r, SIM_HALF_W).poly
    if (!decodeTrial(h0, h1, t, r).success) failures += 1
  }
  const answer = kindOf(failures)
  const perCheck = ((SIM_W * t) / (2 * r)).toFixed(2)
  return {
    answer,
    why: `With r = ${r} and t = ${t}, ${failures} of ${DECODES} decodes failed, so this run is ${WHERE[answer]}. A check holds ${perCheck} errors on average.`,
    evidence: { r, t, decodes: DECODES, failures },
  }
}

/** One fresh game for the browser Challenge. */
export function createWhereIsTheKneeGame(runs: readonly Run[] = drawRuns()): StudentGame<Kind[]> {
  return createScenarioGame(rules, {
    info: {
      decodes: DECODES,
      knee: [...KNEE],
      row_weight: SIM_W,
      runs: runs.map((one) => ({ ...one })),
      measured: { r: SIM_R, curve: CURVE.map((point) => ({ ...point })) },
    },
    names: runs.map((_, place) => `run ${place + 1}`),
    run: async () => {
      const outcomes: Outcome<Kind>[] = []
      for (const one of runs) {
        outcomes.push(runRun(one))
        await new Promise((resolve) => setTimeout(resolve)) // let the page draw between two runs
      }
      return outcomes
    },
  })
}
