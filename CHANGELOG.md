# Changes

## [1.3.0-rc.1](https://github.com/dasdsadwqf/Glyph2Code/releases/tag/v1.3.0-rc.1) · release candidate

- The default comparison uses the English 571-task run of 2026-12-29. Archived measurements, probe losses, submission identities, example panels and expected paper outputs are tracked separately from new results.
- The Node.js runner can verify aggregate statistics, replay code from a checked source ZIP and evaluate a directory of third-party submissions. Resume checks bind configuration, inputs and browser version.
- The four model specifications and seven method adapters now have separate entry points. Generation is offline by default.
- The dataset card, schemas, evaluation examples and test suite document the public interface. The catalog, task IDs and scoring parameters are unchanged by this reorganization.
- Historical measurements require `npm run setup -- historical` and an explicit `--data experiments/data`. Pinned runtime bundles remain compatible with v1.1.0.

## 1.2.0

The earlier evaluator captured transparent PNG screenshots. Keep this version for comparisons that require that rendering path.

## 1.1.0

Versioned reference runtime, ordered inputs and historical measurements are available as separate data packs.
