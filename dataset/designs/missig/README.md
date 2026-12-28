# missig

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/missig/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `missig` · **Catalog anchor** `47c9e6fc3072-p004-ba35abb586:1`

To Explore What Isn't There—Glyph-Based Visualization for Analysis of Missing Values, p. 4, Fig. 1, panel a

**Drawing source**  [MissiGlyph.vue](../_shared/missi/MissiGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "selected": false,
  "missing": 0.3,
  "joint": null,
  "recorded": null,
  "conditional": null
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs missig --example public.png
node evaluation/evaluate.mjs missig --reference target.png --index 0
~~~
