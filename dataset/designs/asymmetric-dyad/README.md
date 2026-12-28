# asymmetric-dyad

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `asymmetric-dyad` · **Catalog anchor** `351772bf023b-p003-e2cc2c026d:1`

Asymmetric Relations in Longitudinal Social Networks, p. 3, Fig. 5

**Drawing source**  [AsymmetricDyadGlyph.vue](../../glyphs/asymmetric-dyad/AsymmetricDyadGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{"ratings":[[1,1],[1,2],[1,2],[1,2],[1,2],[3,4],[3,5],[4,6],[5,5],[5,6],[6,6],[6,5],[7,6],[7,6],[7,7]]}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py asymmetric-dyad --example public.png
python evaluation/evaluate.py asymmetric-dyad --reference target.png --index 0
~~~
