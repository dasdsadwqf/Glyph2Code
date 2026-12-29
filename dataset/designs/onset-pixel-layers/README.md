# onset-pixel-layers

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/onset-pixel-layers/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `onset-pixel-layers` · **Catalog anchor** `13305e3f762a-p001-6d1114eee7:1`

OnSet: A Visualization Technique for Large-scale Binary Set Data, p. 1, Fig. 1

**Drawing source**  [OnSetPixelLayerGlyph.vue](OnSetPixelLayerGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{"record":{"operation":"set","operands":[{"label":"Norton 9","cells":[[true,true,true,true,true,false,true,true,true,false,true,true,true,true,true],[true,true,true,false,true,false,false,false,false,true,true,true,true,true,true],[true,false,false,false,false,true,false,false,false,false,false,true,false,true,true],[true,true,true,false,true,false,false,false,false,false,false,false,false,true,true],[true,true,false,true,true,false,false,false,false,false,true,true,true,true,true],[true,true,false,false,true,true,true,true,true,false,true,true,true,true,true],[false,true,false,false,false,false,false,true,true,false,true,true,true,false,false],[true,false,false,false,true,true,true,true,false,true,true,true,false,false,false],[true,false,true,true,false,false,true,false,false,false,false,false,false,false,false],[true,false,true,true,true,true,true,true,false,true,true,true,true,true,true],[true,true,true,true,false,true,false,false,false,false,false,false,true,false,false],[true,true,false,false,true,true,true,false,true,true,false,false,false,false,false],[true,true,false,false,false,false,true,true,true,false,true,false,false,false,true],[true,true,false,false,false,false,false,true,true,true,false,false,false,false,false],[false,true,false,true,false,false,true,false,true,true,true,false,true,false,true]]}],"focusedCell":[0,4],"focusedLabel":"Guanidoacetic acid"},"context":{}}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs onset-pixel-layers --example public.png
node evaluation/evaluate.mjs onset-pixel-layers --reference target.png --index 0
~~~
