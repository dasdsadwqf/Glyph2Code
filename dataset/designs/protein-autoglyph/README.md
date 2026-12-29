# protein-autoglyph

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/protein-autoglyph/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `protein-autoglyph` · **Catalog anchor** `82e51f55aaf1-p007-5783ae1077:1`

Multivariate visualization using metric scaling, p. 7, Fig. 9

**Drawing source**  [ProteinAutoglyph.vue](ProteinAutoglyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "levels": [
    6,
    5,
    6,
    6,
    1,
    0,
    5,
    1,
    3
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs protein-autoglyph --example public.png
node evaluation/evaluate.mjs protein-autoglyph --reference target.png --index 0
~~~
