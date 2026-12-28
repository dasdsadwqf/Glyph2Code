# controversy-burst

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `controversy-burst` · **Catalog anchor** `3b8ef323d28a-p006-d801617cec:18`

Exploring controversy via sentiment divergences of aspects in reviews, p. 6, Fig. 3, panel a

**Drawing source**  [ControversyGlyph.vue](../../glyphs/controversy/ControversyGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "shares": [
    0.76,
    0.7236842105263158,
    0.6666666666666667
  ],
  "labels": [
    "cooper",
    "cooper",
    "cooper",
    "matthew mcconaughey",
    "anne hathaway",
    "anne hathaway",
    "michael caine"
  ],
  "sentiments": [
    0.4,
    0.4,
    0.4,
    0.6,
    0.5,
    0.5,
    0.6
  ]
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py controversy-burst --example public.png
python evaluation/evaluate.py controversy-burst --reference target.png --index 0
~~~
