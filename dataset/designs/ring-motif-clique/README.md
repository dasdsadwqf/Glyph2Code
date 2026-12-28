# ring-motif-clique

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/ring-motif-clique/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `ring-motif-clique` · **Catalog anchor** `b3ce2855ac58-p007-8c4adb74f9:1`

Noisy Graph Patterns via Ordered Matrices, p. 7, Fig. 3, panel a

**Drawing source**  [RingMotifGlyph.vue](../_shared/ring-motif/RingMotifGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "coveredAreaUnits": 1109.3908072826835,
  "presentAreaUnits": 1109.3908072826835,
  "shared": {
    "start": 0.9124756165641432,
    "length": 0.24821210243654993
  }
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs ring-motif-clique --example public.png
node evaluation/evaluate.mjs ring-motif-clique --reference target.png --index 0
~~~
