# contour-study

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/contour-study/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `contour-study` · **Catalog anchor** `82ce7e0ff4ea-p001-38f5670097:4`

The Influence of Contour on Similarity Perception of Star Glyphs, p. 1, Fig. 1

**Drawing source**  [ContourStudyGlyph.vue](ContourStudyGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs contour-study --example public.png
node evaluation/evaluate.mjs contour-study --reference target.png --index 0
~~~
