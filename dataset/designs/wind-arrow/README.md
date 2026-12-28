# wind-arrow

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/wind-arrow/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `wind-arrow` · **Catalog anchor** `4af1c4d354fc-p020-5f862c14bb:9`

Glyphs for visualizing uncertainty in vector fields, p. 20, Fig. 19, panel 图板中的项目窗 :9

**Drawing source**  [WindGlyph.vue](../_shared/wind/WindGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "east": 0.09205509265774392,
    "north": -1.0497475724914165
  },
  "context": {}
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs wind-arrow --example public.png
node evaluation/evaluate.mjs wind-arrow --reference target.png --index 0
~~~
