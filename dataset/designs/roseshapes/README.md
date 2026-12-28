# roseshapes

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/roseshapes/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `roseshapes` · **Catalog anchor** `5b85589a09de-p003-a580f76af0:1`

Applying feature integration theory to glyph-based information visualization, p. 3, Fig. 6, panel 第1行第1列

**Drawing source**  [RoseShapeGlyph.vue](../_shared/rose-shape/RoseShapeGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "n": 3,
  "d": 1,
  "a": 0.0,
  "radius": 75.22,
  "rotation": 30.0,
  "alpha": 0.337
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs roseshapes --example public.png
node evaluation/evaluate.mjs roseshapes --reference target.png --index 0
~~~
