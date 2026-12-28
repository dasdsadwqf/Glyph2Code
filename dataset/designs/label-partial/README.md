# label-partial

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/label-partial/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `label-partial` · **Catalog anchor** `f8996ff3087f-p001-afd49536b2:4`

Instance-Centric Visualization of Probabilistic Multi-Label Data, p. 1, Fig. 1, panel b

**Drawing source**  [RadialLabelsGlyph.vue](../_shared/radial-labels/RadialLabelsGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    0.0,
    0.0,
    0.13657,
    0.45546,
    0.4733,
    0.0,
    0.0,
    0.17622,
    0.0,
    0.0,
    0.0,
    0.89591,
    0.0,
    0.0,
    0.0,
    0.0,
    0.0,
    0.0,
    0.0
  ]
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs label-partial --example public.png
node evaluation/evaluate.mjs label-partial --reference target.png --index 0
~~~
