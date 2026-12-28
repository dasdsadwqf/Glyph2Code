# mcda-matrix

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `mcda-matrix` · **Anchor** `f808b556a873-p008-d57d28e73d:3`

Multi-Criteria Decision Analysis for Aiding Glyph Design, p. 8, Fig. 7, panel c

**Drawing source**  [McdaGlyph.vue](../../../dataset/glyphs/mcda/McdaGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "cells": [
    false,
    true,
    false,
    false,
    true,
    false,
    false,
    false,
    true,
    false,
    false,
    false,
    false,
    false,
    false,
    true,
    false,
    false,
    false,
    false,
    false,
    false,
    false,
    true,
    true,
    false,
    false,
    false,
    false,
    false,
    false,
    false,
    true,
    true,
    false,
    false
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py mcda-matrix --example public.png
python evaluation/evaluate.py mcda-matrix --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/mcda-matrix.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
