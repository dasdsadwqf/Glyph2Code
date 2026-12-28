# Benchmark

Generate one reusable implementation of a glyph. Keep that submission fixed while the evaluator changes the input. The 571 tasks select 569 designs. Search [the dataset](../dataset/) for previews and source code.

| File | What it defines |
| --- | --- |
| [tasks.json](tasks.json) | Task ID → design ID and optional variant. Omission selects `default`. |
| [generation.json](generation.json) | Public input files, contract fields and accepted submission interfaces. |
| [sampling.json](sampling.json) | Constrained Monte Carlo policy, seed, number of draws and separate precision diagnostics. |
| [scoring.json](scoring.json) | Foreground metric, renderer settings, group size, failure penalty and aggregation. |

## Follow a task

[SmartAdP C](../dataset/designs/C/) maps to design `C` and its default variant. [Ovis](../dataset/designs/ovis/) and [LBSN](../dataset/designs/lbsn-anonymization/) each have two named variants. [Eigenvalue Wheel](../dataset/designs/eigenvalue-wheel/surface/) uses the surface alone. The keys of [tasks.json](tasks.json) are also the random stream identifiers and the filenames under the optional `heldout/` installation.

From the repository root, export the two public files for a task into a new directory. Give those files and your method instructions to the generator. Exclude reference sources, runtime settings, test draws and results. The three tasks with [private artwork](../PROTOCOL.md#local-artwork) require locally reconstructed examples.

```sh
python evaluation/protocol.py C output/C
python scripts/setup.py --only inputs --generate
python evaluation/sampling/materialize.py --check --workers 4
```

The evaluator resolves a task through [dataset/index.json](../dataset/index.json). A design's domain determines legal values. The benchmark selects how to draw them. Published draws and programs are available from the [release](../README.md#reproduce-the-results). See the [reproduction protocol](../PROTOCOL.md) for details.
