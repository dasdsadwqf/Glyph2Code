# noodles

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/noodles/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `noodles` · **Reference source** `cad7aa6d8b6a-p006-51573d6747:5` · **Catalog anchor** `cad7aa6d8b6a-p006-51573d6747:1`

Visualization and Visual Analysis of Ensemble Data: A Survey, p. 6, Fig. 7, panel a，最后一构造阶段

**Drawing source**  [projection-reference.js](projection-reference.js) · [NoodlesGlyph.vue](NoodlesGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "id": "new-ensemble-8",
    "values": [
      -5,
      -3.6,
      -2.8,
      -2,
      -1.4,
      -0.75,
      -0.5,
      -0.25,
      0.2,
      0.44,
      0.68,
      0.9,
      1.45,
      2.1,
      2.8,
      3.5,
      4.25,
      5
    ]
  },
  "context": {
    "parameters": {
      "globalMaxDeviation": 10,
      "rankShadeDivisor": 18,
      "outerRankLimit": null
    }
  }
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs noodles --example public.png
node evaluation/evaluate.mjs noodles --reference target.png --index 0
~~~
