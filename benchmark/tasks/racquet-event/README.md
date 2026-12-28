# racquet-event

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `racquet-event` · **Anchor** `f2d6abe2aa65-p007-f4d23e79e0:1`

Visual Analytics of Multivariate Event Sequence Data in Racquet Sports, p. 7, Fig. 7, panel A

**Drawing source**  [RacquetEventGlyph.vue](../../../dataset/glyphs/racquet-event/RacquetEventGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "ballPos": [
    1,
    0
  ],
  "strikePose": 2,
  "strikeTech": "offensive"
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py racquet-event --example public.png
python evaluation/evaluate.py racquet-event --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/racquet-event.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
