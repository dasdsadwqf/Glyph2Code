# animated-share

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `animated-share` · **Anchor** `f3871738116d-p007-c97752a1f5:1`

Investigating the Role and Interplay of Narrations and Animations in Data Videos, p. 7, Fig. 2(c)

**Drawing source**  [AnimatedShareFrameGlyph.js](../../../dataset/glyphs/animated-share/AnimatedShareFrameGlyph.js)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "displayedShare": 0.8541707
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py animated-share --example public.png
python evaluation/evaluate.py animated-share --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/animated-share.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
