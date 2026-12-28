/**
 * One deliberate mistake per entry, in the code that decides who wins the Challenge.
 * check-challenge-mutations.mjs applies them one at a time and requires the named test to fail.
 */
export const sourceFile = 'src/challenge/where-is-the-knee.ts';
export const testFile = 'src/challenge';

const frame = 'src/challenge/scenario-game.ts';
const byHand = "reproduces every run that was worked out by hand, with the real decoder";

export const mutations = [
  // The win and lose check.
  { name: 'a game with a wrong prediction is won', owner: 'is won only when every prediction is right', file: frame,
    before: 'won: right === cases.length',
    after: 'won: right >= cases.length - 1' },
  { name: 'a wrong prediction counts as right', owner: "is won in fresh games by scaling with the block size, and never by reading the curve as it is",
    before: "prediction === answer,",
    after: "prediction !== answer," },
  // The lab's own outcome.
  { name: "the paper rule ignores the block size", owner: byHand,
    before: "right: onTheCurve(t * share),",
    after: "right: onTheCurve(t)," },
  { name: "every run uses the block size of the page", owner: byHand,
    before: "const { r, t } = one",
    after: "const { t } = one, r = SIM_R" },
  { name: "the successes are counted instead of the failures", owner: byHand,
    before: "if (!decodeTrial(h0, h1, t, r).success) failures += 1",
    after: "if (decodeTrial(h0, h1, t, r).success) failures += 1" },
];
