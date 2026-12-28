"""The BIKE Vault game: six batches of planted errors, and a decoder that can take only so many.

Your job is to say how each batch ends: on the floor, on the knee or in saturation.

This file is a separate Python version of the game on the page. The error positions, the sparse
keys and the Black-Gray-Flip decoder follow the page. To be fast, it keeps a whole block of bits in
one large Python number, so that one shift or one XOR handles all the bits of a block together.
"""

import secrets

from labkit.scenario import Game, Outcome, Round, Rules, shuffled

EXERCISES = ("where-is-the-knee",)
KINDS = ("floor", "knee", "saturation")
DECODES = 100            # planted errors in each run, each with a fresh key
KNEE = (15, 85)          # a run is on the knee when 15 to 85 of its 100 decodes fail
HALF_W = 7               # ones in one row of one block, so 14 in a whole row
ITERATIONS = 10
PAGE_R = 587             # the block size of the exhibits above
BLOCKS = (293, 353, 419, 479, 541, 653)  # every game uses each of these once

# What the page's own decoder does at r = 587: error weight and failure rate, over 10,000 decodes
# with a fresh key for each one.
CURVE = ((13, 0.005), (16, 0.017), (19, 0.056), (21, 0.13), (23, 0.29), (25, 0.54), (27, 0.80), (29, 0.94), (31, 0.99), (34, 1.0))

# Errors for each bit of a block, t / r. Between these ranges lies a gap, so that a right rule
# practically never loses by bad luck.
RANGES = {"floor": (0.0150, 0.0278), "knee": (0.0400, 0.0432), "saturation": (0.0550, 0.0720)}

SHAPE = 'Each item is "floor", "knee" or "saturation".'


# ---------- The rules ----------

def read(item, place):
    if not isinstance(item, str) or item not in KINDS:
        raise TypeError(f"Item {place} of your list is not one of the three words. {SHAPE}")
    return item


RULES = Rules("run", SHAPE, read, lambda prediction, answer: prediction == answer, lambda prediction: f'"{prediction}"')


def kind_of(failures):
    """What a number of failures out of 100 is called."""
    low, high = KNEE
    return "floor" if failures < low else "knee" if failures <= high else "saturation"


# ---------- Drawing the runs ----------

def weights(r, kind):
    low, high = RANGES[kind]
    return [t for t in range(1, r) if low <= t / r <= high]


def on_the_curve(t):
    """What the measured curve at r = 587 says about an error weight, with straight lines between its points."""
    if t <= CURVE[0][0]:
        return "floor"
    for (left, low), (right, high) in zip(CURVE, CURVE[1:]):
        if t <= right:
            return kind_of(DECODES * (low + (high - low) * (t - left) / (right - left)))
    return "saturation"


def read_run(r, t):
    """Think a run through on paper: the right answer, and three careless ones."""
    share = PAGE_R / r
    return (on_the_curve(t * share),                        # the same number of errors in each check
            {"the block size is ignored": on_the_curve(t),
             "the wrong way round": on_the_curve(t / share),
             "scaled with the square root": on_the_curve(t * share**0.5)})


def draw_runs():
    """Draw the answers first, then runs that have them and in which every careless rule is wrong somewhere."""
    while True:
        kinds = [secrets.choice(KINDS) for _ in BLOCKS]
        if set(kinds) == set(KINDS):
            break
    while True:
        runs = [{"r": r, "t": secrets.choice(weights(r, kind))} for r, kind in zip(shuffled(BLOCKS), kinds)]
        reading = [read_run(run["r"], run["t"]) for run in runs]
        if all(any(careless[name] != right for right, careless in reading) for name in reading[0][1]):
            return runs


# ---------- Bits, polynomials and the decoder ----------

def positions(r, count):
    chosen = set()
    while len(chosen) < count:
        chosen.add(secrets.randbelow(r))
    return chosen


def as_bits(chosen):
    return sum(1 << place for place in chosen)


def times(block, row, r):
    """Multiply a block of bits by a sparse row. Every 1 of the row adds one shifted copy."""
    full, result = (1 << r) - 1, 0
    for place in row:
        result ^= ((block << place) | (block >> (r - place))) & full
    return result


def count_checks(syndrome, row, r):
    """For every bit of a block: how many of its 7 checks are not satisfied, as three binary digits."""
    full, ones, twos, fours = (1 << r) - 1, 0, 0, 0
    for place in row:
        check = ((syndrome >> place) | (syndrome << (r - place))) & full
        carry = ones & check
        ones ^= check
        fours ^= twos & carry
        twos ^= carry
    return ones, twos, fours


def exactly(counted, number, r):
    full, (ones, twos, fours) = (1 << r) - 1, counted
    return (ones if number & 1 else ~ones) & (twos if number & 2 else ~twos) & (fours if number & 4 else ~fours) & full


def at_least(counted, number, r):
    found = 0
    for each in range(number, HALF_W + 1):
        found |= exactly(counted, each, r)
    return found


def threshold(weight, r):
    """The specification's straight line for BIKE Level 1, scaled to 7 checks for each bit, and at least 4."""
    share = 0.0069722 * 12323 / 71 * (weight / r) + 13.530 / 71
    return min(max(int(HALF_W * share), 4), HALF_W)


def decode(syndrome, rows, r):
    """Black-Gray-Flip. Return the error that it finds, one block of bits for each row."""
    error = [0, 0]

    def flip(block, chosen):
        nonlocal syndrome
        error[block] ^= chosen
        syndrome ^= times(chosen, rows[block], r)

    for step in range(ITERATIONS):
        if not syndrome:
            break
        limit = threshold(syndrome.bit_count(), r)
        counted = [count_checks(syndrome, row, r) for row in rows]
        black = [at_least(one, limit, r) for one in counted]
        gray = [exactly(one, limit - 1, r) for one in counted]
        for block in (0, 1):
            flip(block, black[block])
        moved = black[0] | black[1]
        if step == 0:
            # Two second looks: at the bits that were just flipped, and at those that nearly were.
            for mask in (black, gray):
                for block in (0, 1):
                    again = mask[block] & at_least(count_checks(syndrome, rows[block], r), 4, r)
                    flip(block, again)
                    moved |= again
        if not moved:
            break
    return error


def one_decode(r, t):
    """Make a key, plant t errors, and say whether the decoder finds exactly these errors."""
    rows = [positions(r, HALF_W) for _ in range(2)]
    planted = [as_bits(positions(r, (t + 1) // 2)), as_bits(positions(r, t // 2))]
    syndrome = times(planted[0], rows[0], r) ^ times(planted[1], rows[1], r)
    return decode(syndrome, rows, r) == planted


# ---------- Running the game ----------

def replay(runs):
    outcomes = []
    for run in runs:
        r, t = run["r"], run["t"]
        failures = sum(not one_decode(r, t) for _ in range(DECODES))
        kind = kind_of(failures)
        words = {"floor": "on the floor", "knee": "on the knee", "saturation": "in saturation"}[kind]
        outcomes.append(Outcome(kind, f"With r = {r} and t = {t}, {failures} of {DECODES} decodes failed, so this run is {words}. "
                                      f"A check holds {2 * HALF_W * t / (2 * r):.2f} errors on average."))
    return outcomes


def create_game(exercise, dealt=None):
    if exercise not in EXERCISES:
        raise ValueError(f"choose one of: {', '.join(EXERCISES)}")
    runs = dealt or draw_runs()
    info = {"decodes": DECODES, "knee": list(KNEE), "row_weight": 2 * HALF_W, "runs": runs,
            "measured": {"r": PAGE_R, "curve": [{"t": t, "failure_rate": rate} for t, rate in CURVE]}}
    names = [f"run {number}" for number in range(1, len(runs) + 1)]
    return Game(RULES, Round(info, names, lambda: replay(runs)))
