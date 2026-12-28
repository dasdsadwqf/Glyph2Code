# sky-star

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `sky-star` · **Anchor** `8b6019ba00e0-p005-3d00af77db:3`

SkyLens: Visual Analysis of Skyline on Multi-Dimensional Data, p. 5, Fig. 4, panel c

**Drawing source**  [SkyLensFigureFour.vue](../../../dataset/glyphs/sky-color/SkyLensFigureFour.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "attributes": [
    0.49082439355272567,
    0.9839228778071422,
    0.3641861657683836,
    0.7394118773539349,
    0.8683774825149501,
    0.5012285032624115,
    1.0,
    0.3797988426908997,
    0.6246050126390778,
    0.371696568467159
  ],
  "dominatingScore": 0.5
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py sky-star --example public.png
python evaluation/evaluate.py sky-star --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/sky-star.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
