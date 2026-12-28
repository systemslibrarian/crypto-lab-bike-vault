# BIKE Vault Python kit

This kit plays the same game as the
[Challenge on the page](https://systemslibrarian.github.io/crypto-lab-bike-vault/#challenge),
on your own computer. You need Python 3.10 or newer. There is nothing to install.

## Start here

1. Open `starters/where_is_the_knee.py` and read it. It prints the measured curve and the six runs of
   each game.
2. Run it. It says that nearly every decode works, so it wins no games yet.

   ```sh
   python3 run_game.py starters/where_is_the_knee.py
   ```

3. Replace the TODO by your own rule.

On Windows, type `py` instead of `python3`.

## The exercise

A run is 100 decodes. For each decode the lab makes a new private key, plants a given number of
errors, and lets the Black-Gray-Flip decoder look for them. A decode fails when the decoder does not
find exactly the planted errors. How many of the 100 decodes will fail?

Answer with one word for each run:

| Word | Meaning |
| --- | --- |
| `"floor"` | fewer than 15 of the 100 decodes fail |
| `"knee"` | from 15 to 85 decodes fail |
| `"saturation"` | more than 85 decodes fail |

`scenario.info()` returns a dictionary:

| Name | Value |
| --- | --- |
| `decodes` | how many decodes each run has, always 100 |
| `knee` | the smallest and the largest number of failures on the knee, always `[15, 85]` |
| `row_weight` | how many bits one parity check looks at, always 14 |
| `measured` | what the page's decoder does at one block size: `r` is 587, and `curve` is a list of points, each with an error weight `t` and a `failure_rate` from 0 to 1 |
| `runs` | a list of six runs, each with a block size `r` and an error weight `t` |

An error vector has two blocks of `r` bits, so 2 x `r` bits in all, and `t` of them are errors. There
are `r` parity checks. No run uses the block size 587.

`predict(scenario)` must return a list of six words, in the order of the runs. You win a game when all
six are right. Every game has at least one run of each kind. There are 540 such lists of answers and
all are equally likely, so guessing wins about 1 game in 540.

A right rule practically never loses by bad luck. No run lies close to a border: floor runs fail about
2 times in 100 or less, knee runs about 36 to 58 times, and saturation runs about 99 times or more. The
chance that a run ends with the wrong word is below 1 in 100,000.

You may call `scenario.info()` up to 8 times per game. `run_game.py` prints what happened in each
game, then your success rate with a 95% interval. Add `--trials 20` to play more games.

As on the page, your program runs in its own Python process and gets only the methods of the scenario.
The decoder runs only after your answer is in. Your program may use 4 seconds for each game. An error,
a broken rule or more time than that ends the whole run, and the stopped game is not a win and not a
loss.

## One difference from the page

The page keeps one number for each bit. This kit keeps a whole block of bits in one large Python number
and counts the failing checks of all bits at the same time. The keys, the errors, the threshold and the
two correction passes are the same, so the failure rates are the same.

## What is in the kit

- `starters/`: the program for you to finish.
- `solutions/`: a worked answer. Try it yourself first.
- `oracle.py`: the drawing of the game, the sparse keys and the decoder.
- `run_game.py`: plays the games and counts the wins.
- `labkit/`: the frame of the game, the separate process and small helper functions. You do not need
  to read it.
- `tests/` and `fixtures/`: checks for the kit itself. Run them with
  `python3 -m unittest discover -s tests`.

This is a teaching model with small numbers, not BIKE itself. Do not use it to protect anything.
