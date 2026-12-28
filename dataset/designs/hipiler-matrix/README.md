# hipiler-matrix

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/hipiler-matrix/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `hipiler-matrix` · **Catalog anchor** `cd9c48fa94fb-p003-2dd913230d:2`

HiPiler: Visual Exploration of Large Genome Interaction Matrices with Interactive Small Multiples, p. 3, Fig. 4

**Drawing source**  [HiPilerMatrixGlyph.vue](HiPilerMatrixGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "cuts": [
    2,
    3,
    8,
    11
  ]
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs hipiler-matrix --example public.png
node evaluation/evaluate.mjs hipiler-matrix --reference target.png --index 0
~~~
