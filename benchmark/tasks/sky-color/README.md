# sky-color

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `sky-color` · **Anchor** `8b6019ba00e0-p005-3d00af77db:2`

SkyLens: Visual Analysis of Skyline on Multi-Dimensional Data, p. 5, Fig. 4, panel b

**Drawing source**  [SkyLensFigureFour.vue](../../../dataset/glyphs/sky-color/SkyLensFigureFour.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "attributes": [
    4,
    2,
    5,
    0,
    2,
    0,
    1,
    5,
    0,
    3
  ],
  "dominatingScore": 0.5
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py sky-color --example public.png
python evaluation/evaluate.py sky-color --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/sky-color.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
