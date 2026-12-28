# contour-study

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `contour-study` · **Catalog anchor** `82ce7e0ff4ea-p001-38f5670097:4`

The Influence of Contour on Similarity Perception of Star Glyphs, p. 1, Fig. 1

**Drawing source**  [ContourStudyGlyph.vue](../../glyphs/contour-study/ContourStudyGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    4,
    1,
    3,
    1,
    3,
    4,
    4,
    3,
    2,
    5
  ]
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py contour-study --example public.png
python evaluation/evaluate.py contour-study --reference target.png --index 0
~~~
