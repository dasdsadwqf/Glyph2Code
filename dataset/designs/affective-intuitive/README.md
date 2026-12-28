# affective-intuitive

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/affective-intuitive/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `affective-intuitive` · **Catalog anchor** `775ea7330c3f-p003-31bfc23567:1`

Glyph-Based Visualization of Affective States, p. 3, Fig. 3

**Drawing source**  [AffectiveIntuitiveGlyph.vue](AffectiveIntuitiveGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "valence": 5,
  "arousal": 9
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs affective-intuitive --example public.png
node evaluation/evaluate.mjs affective-intuitive --reference target.png --index 0
~~~
