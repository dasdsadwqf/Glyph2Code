# onset-pixel-layers

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `onset-pixel-layers` · **Anchor** `13305e3f762a-p001-6d1114eee7:1`

OnSet: A Visualization Technique for Large-scale Binary Set Data, p. 1, Fig. 1

**Drawing source**  [OnSetPixelLayerGlyph.vue](../../../dataset/glyphs/on-set-pixel-layer/OnSetPixelLayerGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{"record":{"operation":"set","operands":[{"label":"Norton 9","cells":[[true,true,true,true,true,false,true,true,true,false,true,true,true,true,true],[true,true,true,false,true,false,false,false,false,true,true,true,true,true,true],[true,false,false,false,false,true,false,false,false,false,false,true,false,true,true],[true,true,true,false,true,false,false,false,false,false,false,false,false,true,true],[true,true,false,true,true,false,false,false,false,false,true,true,true,true,true],[true,true,false,false,true,true,true,true,true,false,true,true,true,true,true],[false,true,false,false,false,false,false,true,true,false,true,true,true,false,false],[true,false,false,false,true,true,true,true,false,true,true,true,false,false,false],[true,false,true,true,false,false,true,false,false,false,false,false,false,false,false],[true,false,true,true,true,true,true,true,false,true,true,true,true,true,true],[true,true,true,true,false,true,false,false,false,false,false,false,true,false,false],[true,true,false,false,true,true,true,false,true,true,false,false,false,false,false],[true,true,false,false,false,false,true,true,true,false,true,false,false,false,true],[true,true,false,false,false,false,false,true,true,true,false,false,false,false,false],[false,true,false,true,false,false,true,false,true,true,true,false,true,false,true]]}],"focusedCell":[0,4],"focusedLabel":"Guanidoacetic acid"},"context":{}}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py onset-pixel-layers --example public.png
python evaluation/evaluate.py onset-pixel-layers --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/onset-pixel-layers.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
