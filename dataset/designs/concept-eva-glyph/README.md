# concept-eva-glyph

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/concept-eva-glyph/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `concept-eva-glyph` · **Catalog anchor** `43b033a2e31f-p002-3d4de6785c:1`

ConceptEVA: Concept-Based Interactive Exploration and Customization of Document Summaries, p. 2, Fig. 1(2e)

**Drawing source**  [ConceptEvaGlyph.vue](ConceptEvaGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "sectionWidths": [
    8.2882,
    0,
    13.2334,
    31.343,
    4.9594,
    3.343,
    1.7403,
    0
  ]
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs concept-eva-glyph --example public.png
node evaluation/evaluate.mjs concept-eva-glyph --reference target.png --index 0
~~~
