# dataink-dog

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/dataink-dog/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `dataink-dog` · **Catalog anchor** `c165ad1393ab-p007-b35f0bd971:1`

DataInk: Direct and Creative Data-Oriented Drawing, p. 7, Fig. 10, panel 项目窗 :1，原生锚点 (469, 392)

**Drawing source**  [DataInkDogGlyph.vue](DataInkDogGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "coat": "tan",
  "leash": "black"
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs dataink-dog --example public.png
node evaluation/evaluate.mjs dataink-dog --reference target.png --index 0
~~~
