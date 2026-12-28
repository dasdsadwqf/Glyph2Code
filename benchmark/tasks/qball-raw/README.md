# qball-raw

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `qball-raw` · **Anchor** `0d76f296386a-p008-0cce1c0ae5:1`

Sparse q-ball imaging towards efficient visual exploration of HARDI data, p. 8, Fig. 9, panel 字典图板

**Drawing source**  [QBallRawGlyph.vue](../../../dataset/glyphs/q-ball-raw/QBallRawGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{"radii":[1.1,1.075,1.05,1.1,1.1,1.075,1.175,1.075,1.1,1.05,1.2,1.025,1.1,1.2,1.1,1.1,1.275,1.2,1.1,1.125,1.025,1.1,1.15,1.025,1.1,1.15,1.3,1.075,1.125,1.1,1.35,1.175,1.1,1.1,0.975,0.975,1.05,1.2,1.1,1.2,1.15,1.1,1.225,1.075,1.05,1.05,1.075,0.95,0.95,1.25,1.125,1.0,0.975,1.075,1.125,0.975,1.025,1.025,0.9,1.2,0.95,1.05,1.025,1.025]}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py qball-raw --example public.png
python evaluation/evaluate.py qball-raw --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/qball-raw.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
