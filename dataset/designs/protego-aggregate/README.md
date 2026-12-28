# protego-aggregate

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/protego-aggregate/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `protego-aggregate` · **Catalog anchor** `cfd88a92cfce-p004-53afe8a1d0:2`

ProtEGOnist: Visual Analysis of Interactions in Small World Networks Using Ego-graphs, p. 4, Fig. 2, panel a

**Drawing source**  [ProtegoGlyph.vue](../_shared/protego/ProtegoGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "relativeSize": 0.95469913,
  "propertyColor": "#da8235"
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs protego-aggregate --example public.png
node evaluation/evaluate.mjs protego-aggregate --reference target.png --index 0
~~~
