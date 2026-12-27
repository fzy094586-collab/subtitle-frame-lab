# The missing 好。 · A Chinese subtitle frame lab

A pair of subtitles show up on screen. Between them the reply **好。**
lasts 32 milliseconds in the SRT. Why does a 25 fps export play as if
nobody answered? Can a one-millisecond overlap show two speakers?

Open [index.html](index.html) locally to inspect the synthetic conversation
at different rates. No installation, upload or server. Or use Node 24:

```sh
node check.mjs
node check.mjs example.srt 30000/1001 --json
node test.mjs
```

At 25 fps the reply occupies [1001,1033) ms. Frame 25 samples at 1000 ms,
frame 26 at 1040 ms. Both miss. At 60 fps one frame sees the reply.
At 25 fps cue 4 shares frame 55 with cue 3. At 24 fps they overlap only
on the continuous clock. No text or timings are changed by the checker.

## Using the knowledge image

The five bilingual notes under [notes](notes/) map to five independently
recorded MCP searches. Mount the local [skills.v5](skills.v5) with
[pin.json](pin.json) and [policy.json](policy.json). [replay.mjs](replay.mjs)
constructs that mount from the local paths, calls knolo_search over stdio,
asserts one hit per query, then exports caller-redacted bundles.

| Search key | Editor decision | Portable proof |
| --- | --- | --- |
| ghostcue | Flag cues with no sample | [Verify](evidence/ghostcue.verify.txt) · [Cite](evidence/ghostcue.cite.txt) |
| sharedframe | Separate clock overlaps from rendered collisions | [Verify](evidence/sharedframe.verify.txt) · [Cite](evidence/sharedframe.cite.txt) |
| flashgap | Inspect a single uncovered frame between visible cues | [Verify](evidence/flashgap.verify.txt) · [Cite](evidence/flashgap.cite.txt) |
| framegrid | Set a precise rational frame rate | [Verify](evidence/framegrid.verify.txt) · [Cite](evidence/framegrid.cite.txt) |
| hanbreak | Review punctuation across internal Chinese line breaks | [Verify](evidence/hanbreak.verify.txt) · [Cite](evidence/hanbreak.cite.txt) |

The files in [evidence](evidence/) also include each query bundle as JSON.
After installing dependencies, verification and replay work offline.

```sh
npm ci --ignore-scripts
node proof.mjs
node replay.mjs fresh-evidence
```

Use a new directory each replay. Session-specific receipt IDs can change.
To check one bundle directly:

```sh
npx --no-install knolo receipt verify evidence/ghostcue.json --pack skills.v5
npx --no-install knolo receipt cite evidence/ghostcue.json --pack skills.v5
```

Image SHA-256 `a1959d1a77715dfc379ddbc4c0d843340f6cca54406e5e1e27a0fe8bad5c9a00`

State root `sha256-e19d53c2ef8706638533ed67ce37103dbcb8df6c80bdfe394793499907b43b39`

The receipt checks retrieval integrity. The independent test checks
the arithmetic by enumerating frames for 140,000 intervals at seven rates.
Review editorial flags against the intended export. For example, two speakers
may deliberately share frames.

## Scope

UTF-8 plain SRT, numbered blocks, two-digit hours, comma milliseconds.
Constant-rate frame-start sampling from time zero, half-open cue bounds,
single track, no cut mapping. Variable frame rate, renderer latency, markup,
font metrics and player-specific positioning are outside this profile.
The punctuation list is a small Simplified Chinese heuristic. Keep
unreleased scripts and subtitle files local.

## Provenance

Original synthetic fixture, code and notes created and tested with OpenAI
Codex on behalf of the entrant. Apache-2.0. The pack contains only the five
notes. Tooling follows the upstream [pack sharing](https://github.com/HiveForensics-AI/knolo-core/blob/main/docs/guides/pack-share-mount.md)
and [receipt](https://github.com/HiveForensics-AI/knolo-core/blob/main/docs/guides/receipt-bundle.md) guides.
