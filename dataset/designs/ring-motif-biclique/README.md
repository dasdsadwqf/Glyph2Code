# ring-motif-biclique

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/ring-motif-biclique/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `ring-motif-biclique` · **Catalog anchor** `b3ce2855ac58-p007-8c4adb74f9:2`

Noisy Graph Patterns via Ordered Matrices, p. 7, Fig. 3, panel a

**Drawing source**  [RingMotifGlyph.vue](../_shared/ring-motif/RingMotifGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "coveredAreaUnits": 696.763513488639,
  "presentAreaUnits": 653.2719049529325,
  "shared": {
    "side": "opposite",
    "start": 0.4998592832052582,
    "end": 0.9997512745680099
  }
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs ring-motif-biclique --example public.png
node evaluation/evaluate.mjs ring-motif-biclique --reference target.png --index 0
~~~
