import starter from '../python/starters/where_is_the_knee.py?raw';
import solution from '../python/solutions/where_is_the_knee.py?raw';
import { mountScenarioPanel } from './challenge/panel';
import { createWhereIsTheKneeGame } from './challenge/where-is-the-knee';

export function mountBikeVaultChallenge(panel: HTMLElement, reveal: () => void): void {
  mountScenarioPanel(panel, {
    lab: 'bike-vault',
    level: 'Advanced',
    goal: 'Predict whether a batch of decodes ends on the floor, on the knee or in saturation when the block size changes.',
    intro:
      'In the DFR lab above, you moved the error weight and watched the failure rate climb from near zero to 100 percent. All of those decodes used one block size. Here every batch has its own block size, so the knee sits somewhere else each time. You write the rule that finds it, and then the lab plants the errors and runs its real decoder.',
    rules:
      'Every game has 6 new runs, and each of the three words is right for at least one of them. There are 540 possible lists of answers and all are equally likely, so guessing wins about 1 game in 540. A right rule does not lose by bad luck: a run ends with another word than expected less than once in a million times. You win a game when all 6 predictions are right. An exception, a wrong return type or a timeout stops the run as an error, and an error is never counted as a win.',
    exercise: {
      id: 'where-is-the-knee',
      label: 'Find the knee for six block sizes',
      description:
        'Each run has a block size r and an error weight t. The lab decodes 100 times with these values, and every time it makes a new private key and plants new errors. A decode fails when the decoder does not find exactly the planted errors. Your program must say whether few, some or nearly all of the 100 decodes fail.',
      inputHint:
        'Return a list of 6 words, in the order of "runs": "floor" for fewer than 15 failures, "knee" for 15 to 85 failures, "saturation" for more than 85 failures.',
      apiHint:
        'def predict(scenario) -> list[str]. Call scenario.info() with nothing between the parentheses. It returns a dictionary with "runs", a list of 6 runs. Each run is a dictionary with "r", the number of bits in one block, and "t", the number of planted errors. "decodes" is always 100, and "knee" holds the smallest and the largest number of failures on the knee. "row_weight" is the number of bits that one parity check looks at. "measured" tells you what the decoder does at the block size of this page: "r" is 587, and "curve" is a list of points with an error weight "t" and a "failure_rate" from 0 to 1.',
      explanation:
        'The success rate is the percentage of fresh games for which all your predictions were right. It shows that your rule fits this decoder at these small block sizes. It does not show how often real BIKE fails: its failure rate is far too small to measure with a few decodes.',
      card: {
        construction:
          'The private key gives r parity checks. Each check looks at 14 positions of the error, 7 in each of the two blocks. There are 2 times r positions, and t of them are errors. A check is unsatisfied when it holds an odd number of errors. The decoder flips the bits that touch many unsatisfied checks.',
        game: 'Every game uses six block sizes between 293 and 653, each of them once. The row weight, the decoder and its 10 iterations are the same as above. Every game has at least one run of each kind. No run lies close to a border between two kinds.',
        budget: 'Reading the facts is free, and you may do it up to 8 times. You get one list of answers per game.',
        predict:
          'At the block size 587 the decoder fails about half of the time when 25 errors are planted. Before you run anything, write down at which error weight you expect the same in a block of half that size, and say why.',
        notes: [
          'The curve in "measured" comes from 10,000 decodes for each point, with this page’s decoder.',
          'You can measure the curve again in the DFR lab above.',
          'A real sender always plants the error weight that the parameters ask for. Only this model lets you change it.',
        ],
        links: [
          { href: 'https://doi.org/10.1109/isit.2013.6620590', label: 'Misoczki, Tillich, Sendrier and Barreto: the original QC-MDPC paper' },
          { href: 'https://doi.org/10.1007/978-3-030-44223-1_3', label: 'Drucker, Gueron and Kostić: the Black-Gray-Flip decoder' },
        ],
      },
      starter,
      solution,
      solutionTitle: 'Count the errors in each check, not the errors.',
      prediction: 'Every fresh game is won: 100% success.',
      solutionExplanation:
        'A check looks at 14 of the 2 times r positions. So it holds 7 times t divided by r errors on average. The decoder sees only which checks are unsatisfied. When a block is half as big and holds half as many errors, every check holds as many errors as before, and the decoder does as well as before. So the program turns every error weight into the weight that gives the same number of errors in each check at the block size 587. Then it reads the failure rate from the measured curve. A program that looks up the error weight without changing it is wrong in every game: 18 errors are harmless in a block of 587 bits, but they are far too many for a block of 293 bits. This is why the block size and the error weight of BIKE have to be chosen together.',
      createGame: () => createWhereIsTheKneeGame(),
    },
    returnShape:
      'In this lab, <code>predict(scenario)</code> returns a list of 6 words, for example <code>return ["floor", "knee", "saturation", "floor", "knee", "floor"]</code>.',
    classroom: {
      steps: [
        'Run the starter without changing it. For one run, work out how many errors a check holds on average.',
        'Write down your six answers before you change the program.',
        'Finish the program and compare your measured success with your prediction.',
        'Set the DFR lab to the error weight 25 and run it. Then find the error weight that you expect to give the same failure rate in a block of 293 bits.',
        'BIKE Level 1 has r = 12323, a row weight of 142 and 134 errors. Work out how many errors one of its checks holds on average. It is more than here. Think about why the decoder still works: how many checks touch each bit there, and how many touch each bit here?',
      ],
      handIn: 'Hand in your program, the exported results and your answers to the last two steps.',
    },
  }, reveal);
}
