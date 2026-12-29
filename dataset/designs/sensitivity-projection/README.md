# sensitivity-projection

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/sensitivity-projection/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `sensitivity-projection` · **Catalog anchor** `50d879ca0371-p009-9db9c2b2be:1`

The Generalized Sensitivity Scatterplot, p. 9, Fig. 10

**Drawing source**  [SensitivityProjectionGlyph.vue](SensitivityProjectionGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "record": {
    "point": [
      4.914337158203125,
      5.540316263834636
    ],
    "sensitivities": [
      {
        "id": "Z1",
        "vector": [
          1,
          0.6666667244992852
        ]
      }
    ]
  },
  "context": {}
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs sensitivity-projection --example public.png
node evaluation/evaluate.mjs sensitivity-projection --reference target.png --index 0
~~~
