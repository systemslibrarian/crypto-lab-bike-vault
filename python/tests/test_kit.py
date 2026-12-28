"""Checks for the take-home kit. Run from the kit's folder: python3 -m unittest discover -s tests"""

import json
import math
import unittest

from kit_checks import ROOT, FrameChecks, oracle, run_game

GAMES = json.loads((ROOT / "fixtures" / "runs.json").read_text(encoding="utf-8"))["games"]


def chance_of(low, high, rate, count=oracle.DECODES):
    """The exact chance that between low and high of `count` decodes fail."""
    return sum(math.comb(count, one) * rate**one * (1 - rate) ** (count - one) for one in range(low, high + 1))


class BikeVaultTests(FrameChecks, unittest.TestCase):
    EXERCISE = "where-is-the-knee"
    SOLUTION = STARTER = "where_is_the_knee.py"
    # This program looks up the error weight as it stands and ignores the block size.
    CONTROL = ('run["t"] / run["r"] * measured["r"]', 'run["t"]')
    WRONG_ITEMS = ("Knee", 1, None, True, ["knee"])

    def wrong(self, answer):
        return "knee" if answer != "knee" else "floor"

    def test_runs_worked_out_by_hand_are_reproduced(self):
        for one in GAMES:
            runs = [{"r": run["r"], "t": run["t"]} for run in one["runs"]]
            predicted = self.program()(run_game.open_oracle(oracle.create_game(self.EXERCISE, runs))[0])
            for run, prediction, outcome in zip(one["runs"], predicted, oracle.replay(runs), strict=True):
                with self.subTest(run["why"]):
                    self.assertAlmostEqual(run["t"] * oracle.PAGE_R / run["r"], run["same_at_587"], 1)
                    self.assertEqual((prediction, outcome.answer), (run["kind"], run["kind"]))
                    self.assertEqual(oracle.read_run(run["r"], run["t"])[0], run["kind"])

    def test_every_game_has_all_three_answers_and_catches_each_careless_rule(self):
        lists = set()
        for _ in range(6000):
            runs = oracle.draw_runs()
            self.assertEqual(sorted(run["r"] for run in runs), list(oracle.BLOCKS))
            reading = [oracle.read_run(run["r"], run["t"]) for run in runs]
            kinds = tuple(right for right, _ in reading)
            self.assertEqual(set(kinds), set(oracle.KINDS))
            for run, kind in zip(runs, kinds):
                self.assertIn(run["t"], oracle.weights(run["r"], kind))
            for name in reading[0][1]:
                self.assertTrue(any(careless[name] != right for right, careless in reading), name)
            lists.add(kinds)
        # 3^6 - 3 x 2^6 + 3 = 540 lists of answers, 11 games each on average.
        self.assertGreater(len(lists), 530)

    def test_the_borders_are_far_from_every_run_that_can_be_drawn(self):
        # Measured with 10,000 decodes for each run closest to a border: floor runs fail at most 1.9%,
        # knee runs 36.5% to 57.7%, saturation runs at least 99.0%. The rates below allow for more.
        low, high = oracle.KNEE
        self.assertLess(1 - chance_of(0, low - 1, 0.024), 1e-7)
        self.assertLess(1 - chance_of(low, high, 0.34), 1e-5)
        self.assertLess(1 - chance_of(low, high, 0.63), 1e-6)
        self.assertLess(chance_of(0, high, 0.985), 1e-9)
        for count, kind in ((0, "floor"), (14, "floor"), (15, "knee"), (85, "knee"), (86, "saturation"), (100, "saturation")):
            self.assertEqual(oracle.kind_of(count), kind)

    def test_the_measured_curve_holds_for_this_decoder(self):
        for t, rate in ((19, 0.056), (25, 0.54), (29, 0.94)):
            count = 1500
            failed = sum(not oracle.one_decode(oracle.PAGE_R, t) for _ in range(count)) / count
            self.assertLess(abs(failed - rate), 5 * math.sqrt(rate * (1 - rate) / count) + 0.01, t)

    def test_the_decoder_one_part_at_a_time(self):
        # One error at place 0 of block 0: the checks at the places of the row fail, and nothing else.
        row, other = {1, 2, 4, 8, 16, 32, 64}, {3, 10, 25, 50, 90, 140, 200}
        syndrome = oracle.times(1, row, 293)
        self.assertEqual(syndrome, sum(1 << place for place in row))
        counted = oracle.count_checks(syndrome, row, 293)
        self.assertEqual(oracle.exactly(counted, 7, 293), 1)  # only place 0 has all its 7 checks failing
        self.assertEqual(oracle.decode(syndrome, [row, other], 293), [1, 0])
        self.assertEqual(oracle.decode(0, [row, other], 293), [0, 0])
        self.assertEqual(oracle.times(1 << 292, {1}, 293), 1)  # the shift goes around
        # The straight line reaches 5 when 1.2101 x S / 587 + 0.1906 is 5/7, so S = 254.05.
        self.assertEqual([oracle.threshold(weight, 587) for weight in (0, 90, 254, 255)], [4, 4, 4, 5])


if __name__ == "__main__":
    unittest.main()
