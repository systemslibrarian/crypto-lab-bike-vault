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

## Related Demos

- [crypto-lab-kyber-vault](https://systemslibrarian.github.io/crypto-lab-kyber-vault/) — ML-KEM, the lattice-based KEM standard, for comparison.
- [crypto-lab-hqc-vault](https://systemslibrarian.github.io/crypto-lab-hqc-vault/) — another code-based post-quantum KEM (HQC).
- [crypto-lab-mceliece-gate](https://systemslibrarian.github.io/crypto-lab-mceliece-gate/) — Classic McEliece, the conservative code-based KEM.
- [crypto-lab-ntru-classic](https://systemslibrarian.github.io/crypto-lab-ntru-classic/) — NTRU lattice-based encryption for contrast.
- [crypto-lab-syndrome-drain](https://systemslibrarian.github.io/crypto-lab-syndrome-drain/) — decoding-failure / DOOM attacks against BIKE, HQC, and McEliece.

---

*Part of the [Crypto Lab](https://crypto-lab.systemslibrarian.dev/) suite.*

*"So whether you eat or drink or whatever you do, do it all for the glory of God." — 1 Corinthians 10:31*

## Publishing requests

`npm run deploy` requests the existing `deploy-pages.yml` workflow at `main`.
The workflow retains unit, production-build and complete browser gates.
Request success does not establish publication; inspect current-head CI,
actual deployment and the public application. Failed requests retain their nonzero status.

## Further reading

<!-- BEGIN GENERATED FURTHER READING -->

- **AES component.** National Institute of Standards and Technology (US). Advanced Encryption Standard (AES). FIPS 197, updated 2023. [doi:10.6028/NIST.FIPS.197-upd1](https://doi.org/10.6028/NIST.FIPS.197-upd1). The defining AES construction specification for the component named in the lab.
- **GCM component.** Morris J. Dworkin. Recommendation for Block Cipher Modes of Operation: Galois/Counter Mode (GCM) and GMAC. NIST SP 800-38D, 2007. [doi:10.6028/NIST.SP.800-38D](https://doi.org/10.6028/NIST.SP.800-38D). The authenticated-encryption mode specification for AES-GCM.

<!-- END GENERATED FURTHER READING -->

The page and this list share `src/reading.json`. Run `npm run reading:write` in the application directory after editing it; the build runs `npm run reading:check`. [The verification record](docs/doi-verification.json) records bibliographic metadata and editions. Existing cryptographic code and dated research claims are unchanged.
