# crypto-lab-bike-vault

## What It Is

This project is an interactive demo of BIKE (Bit Flipping Key Encapsulation) built on QC-MDPC codes, with the derived shared secret used in AES-256-GCM. BIKE is a key encapsulation mechanism for establishing a shared secret over an untrusted channel without pre-shared keys. It addresses the key exchange problem under post-quantum assumptions by relying on code-based hardness rather than lattice assumptions. Security-wise, BIKE is an asymmetric post-quantum KEM, while AES-256-GCM is a symmetric authenticated-encryption primitive used after shared-secret agreement.

Rather than describe BIKE's mechanisms in prose alone, the demo lets you watch them run. A live circulant builder shows how one short row, cyclically shifted, defines a whole quasi-cyclic block; a sparse-vs-dense key visual makes the trapdoor (private = sparse and structured, public = dense and structureless) perceptual; and a step-by-step decoder animates the real Black-Gray-Flip algorithm — Black bits crossing the adaptive threshold and flipping, then the two masked correction passes BGF is named for (the Black pass un-flipping bits that still look wrong, the Gray pass reviewing the bits that were on the bubble), and the syndrome weight collapsing toward zero or stalling on a failure. An error-weight slider and a DFR lab let you push the error past what the code can correct and measure the decoding-failure rate climbing off the floor. Every visualization is driven by the demo's real in-browser QC-MDPC arithmetic, not scripted output.

A zero residual syndrome means the candidate satisfies the parity checks. The simulation also compares the recovered error positions with the planted ones, and uses a shared key for AES only if those checks pass and the secrets match. This classroom simulation illustrates the earlier BGF decoder. BIKE v5.2 specifies BIKE-Flip (Section 2.3) and checks a regenerated error vector during decapsulation (Table 3).

Parameters: the page runs the BIKE Level 1 *structure* at reduced parameters (r = 587, w = 14, t = 13) so everything completes instantly in a browser. Spec BIKE Level 1 is r = 12,323, w = 142, t = 134 with a design DFR below 2⁻¹²⁸; the reduced parameters here measure around 0.5% (≈ 2⁻⁷·⁶), and the page says so wherever it quotes either number.

The message panel demonstrates key establishment followed by authenticated encryption in one browser. It uses a reduced teaching model of BIKE. Peer identity and replay handling belong to the surrounding protocol. [NIST SP 800-227, Recommendations for Key-Encapsulation Mechanisms](https://csrc.nist.gov/pubs/sp/800/227/final).

## When to Use It

- Evaluate code-based post-quantum KEM behavior in a browser demo. This fits when you want to inspect BIKE flow and outputs without deploying native crypto toolchains.
- Teach BIKE and QC-MDPC concepts to engineers or students. The panelized UI maps core steps to concrete artifacts like keys, ciphertext, and shared-secret checks.
- Compare post-quantum assumptions across KEM families. It is useful when discussing BIKE vs ML-KEM tradeoffs and cryptographic diversity planning.
- Prototype educational workflows that pair a KEM with symmetric encryption. The demo shows how BIKE output can feed AES-256-GCM in an end-to-end sequence.
- Do NOT use this implementation for production cryptography. It is explicitly an illustrative browser simulation and not a hardened, validated BIKE deployment.

## Challenge: Where Is the Knee?

The [Challenge panel](https://systemslibrarian.github.io/crypto-lab-bike-vault/#challenge) lets students write and run Python in the page. It has one exercise, at advanced level.

| The program receives | It must return |
| --- | --- |
| six runs, each with a block size `r` and an error weight `t`, and the failure rates that were measured at `r` = 587 | a list of six words: `"floor"`, `"knee"` or `"saturation"` |

A game is won only when all answers agree with the lab. The lab computes no outcome before it has the answers. It then plants 100 fresh errors for each run, each under a fresh private key, and counts how often the page's own Black-Gray-Flip decoder fails.

| Program | Predicted wins | Why |
| --- | --- | --- |
| The worked solution | every game | It scales `t` with the block size, because the errors in each check decide. |
| The starter, which answers `"floor"` for everything | none | In every game each of the three words is right at least once. |
| A program that reads the curve without scaling | none | In every game the block size moves some run to another part of the curve. |
| The best guess without the facts | 1 in 540 | The answers are drawn first, and the 540 possible lists are equally likely. |

The page counts wins over 10 to 20 fresh games and shows the success rate with a 95% interval. An exception, a wrong return type or a timeout stops the run as an error and is never counted as a win. The runs keep clear of the borders between the words. A right rule loses to bad luck in fewer than 1 of 250,000 games.

The rules of the game are in `src/challenge/where-is-the-knee.ts`. Python runs in the browser with Pyodide, which is served from this site and is loaded only after the first run.

**Python kit.** The panel links to `bike-vault-python-kit.zip`, which plays the same game on your own computer. It needs Python 3.10 or newer and nothing else. Its source is in [`python/`](python/), with its own [README](python/README.md).

## Live Demo

**[systemslibrarian.github.io/crypto-lab-bike-vault](https://systemslibrarian.github.io/crypto-lab-bike-vault/)**

The demo lets you move through BIKE primer material, run key generation, perform encapsulation/decapsulation, and test message encryption with AES-256-GCM. You can use controls including Generate Keypair, Encapsulate (Alice), Decapsulate (Bob), panel navigation tabs, and the message input for encryption. Along the way you can toggle bits in the live circulant block, inspect the sparse-vs-dense key trapdoor, and step or play through the Black-Gray-Flip decoder one iteration and one masked pass at a time. Two controls let you break it on purpose: an error-weight slider that plants more errors than the code is provisioned to correct, and a DFR lab that runs hundreds of real decodes at a chosen weight and plots the measured failure rate — a flat floor, a sharp knee, then saturation at 100%. A collapsible terms strip and a deferred "Go deeper" hardness card keep the on-ramp gentle for newcomers while preserving the depth for specialists. Every parameter value in the copy is filled in from the constants the code actually runs, so the prose cannot drift from the live output.

## What Can Go Wrong

- **Stale session state:** AES is available only after matching shared secrets in the current KEM attempt. New key generation, encapsulation and decapsulation invalidate prior AES keys and outputs; failed or outdated asynchronous results cannot report a current end-to-end success.
- **Decoding failures:** QC-MDPC decoders have a nonzero decoding-failure rate, and the bit-flipping decoder must be tuned to keep that rate negligibly small.
- **Reaction attacks:** leaking whether decapsulation succeeded or failed across many queries can reveal information about the secret key, so the IND-CCA transform and constant-time decoding matter.
- **Not a finalized standard:** BIKE was a NIST PQC round-4 candidate and was not selected for standardization, so it is less settled than ML-KEM.
- **Simulation, not hardened:** this browser demo illustrates the BIKE flow and is not a constant-time, validated implementation.
- **Symmetric-layer misuse:** the AES-256-GCM step still requires correct nonce handling; a KEM does not protect against misuse of the data-encryption stage.

- **Physical fault injection:** [Paiva et al., ePrint 2026/2492 (15 October 2026)](https://eprint.iacr.org/2026/2492) report HQC/BIKE key recovery using valid ciphertexts and faults in decapsulation outside the Fujisaki–Okamoto verification step, with laser fault-injection experiments on an STM32H7 microcontroller. This is a demonstrated hardware attack under physical fault-injection conditions, not a mathematical break of the code-based assumptions or a remote browser attack. Protecting the FO check alone does not cover the full fault surface; constant-time execution addresses timing leakage, not injected faults. This browser demo does not reproduce the hardware attack or establish fault resistance.

## Real-World Usage

- BIKE is a code-based KEM that was a NIST Post-Quantum Cryptography round-4 candidate, evaluated as part of broadening beyond lattice assumptions.
- Code-based KEMs are valued for cryptographic diversity, so a future break of lattice schemes would not take down every deployed system.
- BIKE is available in the Open Quantum Safe `liboqs` library for experimentation and benchmarking.
- It is of research and prototyping interest for hybrid KEM constructions rather than mainstream production deployment today.

## How to Run Locally

```bash
git clone https://github.com/systemslibrarian/crypto-lab-bike-vault
cd crypto-lab-bike-vault
npm install
npm run dev
```

No environment variables are required.

## Tests

`npm test` runs the Python kit's tests, the unit tests and the tests of the publishing request. `npm run test:a11y` runs the browser tests.

The Challenge adds:

- 11 unit tests: scenarios worked out by hand and run with the lab's own code, the win and lose check, fresh scenarios, and every refused answer.
- 16 tests of the Python kit, which run with `npm test` and need only Python 3.10 or newer.
- 14 browser tests that run real Python in the page, with an axe check of the finished panel at three widths.
- `npm run test:challenge-mutations`, which makes 5 deliberate mistakes in the rules, one at a time, and requires a named test to fail for each. The record is `mutation-evidence-challenge.json`.

## Publishing requests

`npm run deploy` requests the existing `deploy-pages.yml` workflow at `main`.
The workflow retains unit, production-build and complete browser gates.
Request success does not establish publication; inspect current-head CI,
actual deployment and the public application. Failed requests retain their nonzero status.

## Further reading

<!-- BEGIN GENERATED FURTHER READING -->

The research papers and specifications behind this lab: where each construction comes from, the attacks and analyses that test it, and the standards it follows. Each note says what that source adds to this lab.

- **Original QC-MDPC McEliece paper.** Rafael Misoczki, Jean-Pierre Tillich, Nicolas Sendrier and Paulo S. L. M. Barreto. MDPC-McEliece: New McEliece Variants from Moderate Density Parity-Check Codes. IEEE International Symposium on Information Theory (ISIT), 2013. [doi:10.1109/isit.2013.6620590](https://doi.org/10.1109/isit.2013.6620590). Proposes McEliece variants built on moderate-density parity-check codes and on their quasi-cyclic form, reduces their security under stated hypotheses to the decoding problem, and gets compact keys from the quasi-cyclic structure that the Code Primer and Key Gen panels build at reduced parameters.
- **Black-Gray-Flip decoder.** Nir Drucker, Shay Gueron and Dušan Kostić. QC-MDPC Decoders with Several Shades of Gray. Post-Quantum Cryptography (PQCrypto), 2020. [doi:10.1007/978-3-030-44223-1_3](https://doi.org/10.1007/978-3-030-44223-1_3). QC-MDPC decoder variants named for their Black and Gray bit sets, including the Black-Gray-Flip decoder that the Encap / Decap panel steps through at reduced parameters; BIKE v5.2 itself specifies a later decoder, BIKE-Flip.
- **Reaction attack on QC-MDPC.** Qian Guo, Thomas Johansson and Paul Stankovski. A Key Recovery Attack on MDPC with CCA Security Using Decoding Errors. Advances in Cryptology (ASIACRYPT), 2016. [doi:10.1007/978-3-662-53887-6_29](https://doi.org/10.1007/978-3-662-53887-6_29). A key-recovery attack on MDPC encryption with CCA security that uses decoding errors, the reaction attack behind this lab's warning that leaking whether decapsulation failed reveals the secret key and the reason the decoding-failure rate measured in the DFR Lab matters.
- **Weak keys and decryption-failure attack on BIKE.** Tianrui Wang, Anyu Wang and Xiaoyun Wang. Exploring Decryption Failures of BIKE: New Class of Weak Keys and Key Recovery Attacks. Advances in Cryptology (CRYPTO), 2023. [doi:10.1007/978-3-031-38548-3_3](https://doi.org/10.1007/978-3-031-38548-3_3). The class of weak keys and the key-recovery attack that the Encap / Decap and BIKE vs ML-KEM panels cite for a lower bound of about 2^-116.61 on BIKE Level 1's average decryption-failure rate, above its 2^-128 design target.
- **Timing attack on BIKE decapsulation.** Qian Guo, Clemens Hlauschek, Thomas Johansson, Norman Lahr, Alexander Nilsson and Robin Leander Schröder. Don't Reject This: Key-Recovery Timing Attacks Due to Rejection-Sampling in HQC and BIKE. IACR Transactions on Cryptographic Hardware and Embedded Systems, 2022(3), 2022. [doi:10.46586/tches.v2022.i3.223-263](https://doi.org/10.46586/tches.v2022.i3.223-263). Shows that, even with a constant-time decoder, the timing of the constant-weight sampler in BIKE decapsulation tells an attacker whether decoding succeeded, and uses that in the reaction attack above to recover the secret key's distance spectrum from about 5.8 × 10^7 idealized timing queries; this browser simulation makes no constant-time claim.
- **NIST fourth-round status report.** Gorjan Alagic et al. Status Report on the Fourth Round of the NIST Post-Quantum Cryptography Standardization Process. NIST IR 8545, 2025. [doi:10.6028/nist.ir.8545](https://doi.org/10.6028/nist.ir.8545). Reports NIST's fourth-round evaluation of BIKE, Classic McEliece, HQC and SIKE and its decision to standardize only HQC, the status behind this page's Not Selected labels for BIKE.
- **AES component.** National Institute of Standards and Technology (US). Advanced Encryption Standard (AES). FIPS 197, updated 2023. [doi:10.6028/NIST.FIPS.197-upd1](https://doi.org/10.6028/NIST.FIPS.197-upd1). The defining AES construction specification for the component named in the lab.
- **GCM component.** Morris J. Dworkin. Recommendation for Block Cipher Modes of Operation: Galois/Counter Mode (GCM) and GMAC. NIST SP 800-38D, 2007. [doi:10.6028/NIST.SP.800-38D](https://doi.org/10.6028/NIST.SP.800-38D). The authenticated-encryption mode specification for AES-GCM.

<!-- END GENERATED FURTHER READING -->

## Related demos

<!-- BEGIN GENERATED RELATED DEMOS -->

- [HQC Vault](https://systemslibrarian.github.io/crypto-lab-hqc-vault/)
- [Syndrome Drain](https://systemslibrarian.github.io/crypto-lab-syndrome-drain/)
- [McEliece Gate](https://systemslibrarian.github.io/crypto-lab-mceliece-gate/)
- [Kyber Vault](https://systemslibrarian.github.io/crypto-lab-kyber-vault/)
- [NTRU Classic](https://systemslibrarian.github.io/crypto-lab-ntru-classic/)

<!-- END GENERATED RELATED DEMOS -->

The page and these two lists share `src/reading.json` and `src/related.json`. Run `npm run reading:write` in the application directory after editing either; the build runs `npm run reading:check`. [The verification record](docs/doi-verification.json) records bibliographic metadata and editions. Existing cryptographic code and dated research claims are unchanged.

---

*Part of the [Crypto Lab](https://crypto-lab.systemslibrarian.dev/) suite.*

*"So whether you eat or drink or whatever you do, do it all for the glory of God." — 1 Corinthians 10:31*
