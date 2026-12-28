# onset-pixel-layers

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/onset-pixel-layers/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `onset-pixel-layers` · **Catalog anchor** `13305e3f762a-p001-6d1114eee7:1`

OnSet: A Visualization Technique for Large-scale Binary Set Data, p. 1, Fig. 1

**Drawing source**  [OnSetPixelLayerGlyph.vue](OnSetPixelLayerGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{"record":{"operation":"set","operands":[{"label":"Norton 9","cells":[[true,true,true,true,true,false,true,true,true,false,true,true,true,true,true],[true,true,true,false,true,false,false,false,false,true,true,true,true,true,true],[true,false,false,false,false,true,false,false,false,false,false,true,false,true,true],[true,true,true,false,true,false,false,false,false,false,false,false,false,true,true],[true,true,false,true,true,false,false,false,false,false,true,true,true,true,true],[true,true,false,false,true,true,true,true,true,false,true,true,true,true,true],[false,true,false,false,false,false,false,true,true,false,true,true,true,false,false],[true,false,false,false,true,true,true,true,false,true,true,true,false,false,false],[true,false,true,true,false,false,true,false,false,false,false,false,false,false,false],[true,false,true,true,true,true,true,true,false,true,true,true,true,true,true],[true,true,true,true,false,true,false,false,false,false,false,false,true,false,false],[true,true,false,false,true,true,true,false,true,true,false,false,false,false,false],[true,true,false,false,false,false,true,true,true,false,true,false,false,false,true],[true,true,false,false,false,false,false,true,true,true,false,false,false,false,false],[false,true,false,true,false,false,true,false,true,true,true,false,true,false,true]]}],"focusedCell":[0,4],"focusedLabel":"Guanidoacetic acid"},"context":{}}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs onset-pixel-layers --example public.png
node evaluation/evaluate.mjs onset-pixel-layers --reference target.png --index 0
~~~
