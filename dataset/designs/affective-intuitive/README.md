# affective-intuitive

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/affective-intuitive/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `affective-intuitive` · **Catalog anchor** `775ea7330c3f-p003-31bfc23567:1`

Glyph-Based Visualization of Affective States, p. 3, Fig. 3

**Drawing source**  [AffectiveIntuitiveGlyph.vue](AffectiveIntuitiveGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "valence": 5,
  "arousal": 9
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs affective-intuitive --example public.png
node evaluation/evaluate.mjs affective-intuitive --reference target.png --index 0
~~~
