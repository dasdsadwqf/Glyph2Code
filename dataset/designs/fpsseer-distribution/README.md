# fpsseer-distribution

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `fpsseer-distribution` · **Catalog anchor** `30dfaaaa15ac-p004-801a13386e:2`

FPSSeer: Visual analysis of game frame rate data, p. 4, Fig. 4

**Drawing source**  [FpsseerDistributionPublicationGlyph.vue](../../glyphs/fpsseer-distribution-publication/FpsseerDistributionPublicationGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "radii": [
    0.827757929027016,
    0.8218587067966602,
    0.4161263575805902,
    0.8400768738555692,
    1.1008246689710888,
    0.6641517505275808,
    0.8344118810876994,
    0.878471805532044
  ]
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py fpsseer-distribution --example public.png
python evaluation/evaluate.py fpsseer-distribution --reference target.png --index 0
~~~
