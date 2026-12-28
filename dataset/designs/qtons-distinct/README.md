# qtons-distinct

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/qtons-distinct/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `qtons-distinct` · **Catalog anchor** `30a8084c2f70-p002-53f172ab6e:11`

Quantitative Texton Sequences for Legible Bivariate Maps, p. 2, Fig. 1, panel b

**Drawing source**  [QtonsGlyph.vue](../_shared/qtons/QtonsGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "value": -1.0
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs qtons-distinct --example public.png
node evaluation/evaluate.mjs qtons-distinct --reference target.png --index 0
~~~
