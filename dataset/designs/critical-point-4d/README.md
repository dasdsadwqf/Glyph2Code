# critical-point-4d

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/critical-point-4d/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `critical-point-4d` · **Catalog anchor** `831a47c500f0-p005-de149afc45:16`

Visualization of 4D Vector Field Topology, p. 5, Fig. Table 4, panel p (restored complete owned glyph)

**Drawing source**  [CriticalPoint4dGlyph.vue](CriticalPoint4dGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "blocks": [
    {
      "axes": [
        0
      ],
      "real": -1
    },
    {
      "axes": [
        1
      ],
      "real": 1
    },
    {
      "axes": [
        2,
        3
      ],
      "real": 1
    }
  ]
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs critical-point-4d --example public.png
node evaluation/evaluate.mjs critical-point-4d --reference target.png --index 0
~~~
