# animated-share

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `animated-share` · **Catalog anchor** `f3871738116d-p007-c97752a1f5:1`

Investigating the Role and Interplay of Narrations and Animations in Data Videos, p. 7, Fig. 2(c)

**Drawing source**  [AnimatedShareFrameGlyph.js](../../glyphs/animated-share/AnimatedShareFrameGlyph.js)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "displayedShare": 0.8541707
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py animated-share --example public.png
python evaluation/evaluate.py animated-share --reference target.png --index 0
~~~
