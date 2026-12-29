# contour-study

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/contour-study/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `contour-study` · **Catalog anchor** `82ce7e0ff4ea-p001-38f5670097:4`

The Influence of Contour on Similarity Perception of Star Glyphs, p. 1, Fig. 1

**Drawing source**  [ContourStudyGlyph.vue](ContourStudyGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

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

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs contour-study --example public.png
node evaluation/evaluate.mjs contour-study --reference target.png --index 0
~~~
