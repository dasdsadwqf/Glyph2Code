# baobab-node

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/baobab-node/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `baobab-node` · **Catalog anchor** `8070aad398c5-p008-f89d2e3d97:1`

BaobabView: Interactive construction and analysis of decision trees, p. 8, Fig. 11

**Drawing source**  [BaobabGlyph.vue](../_shared/baobab/BaobabGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "distribution": null,
  "weights": [
    0.13978,
    0.15054,
    0.13978,
    0.11828,
    0.16129,
    0.15054,
    0.13978
  ]
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs baobab-node --example public.png
node evaluation/evaluate.mjs baobab-node --reference target.png --index 0
~~~
