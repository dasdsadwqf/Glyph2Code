# prism-attribution

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `prism-attribution` · **Catalog anchor** `9e405da74c0f-p005-05fcc3c788:1`

PrismBreak: Exploration of Multi-Dimensional Mixture Models, p. 5, Fig. 4

**Drawing source**  [PrismAttributionGlyph.vue](../../glyphs/prism-attribution/PrismAttributionGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "coefficients": [
    0,
    1,
    0,
    0,
    0,
    0,
    0,
    0,
    0
  ]
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py prism-attribution --example public.png
python evaluation/evaluate.py prism-attribution --reference target.png --index 0
~~~
