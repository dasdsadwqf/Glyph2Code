# controversy-divergence

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `controversy-divergence` · **Anchor** `3b8ef323d28a-p006-d801617cec:1`

Exploring controversy via sentiment divergences of aspects in reviews, p. 6, Fig. 3

**Drawing source**  [ControversyGlyph.vue](../../../dataset/glyphs/controversy/ControversyGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{"negativeFraction":0.5181980246963843,"ratings":[9.652777777777779,1.625,0.875,3.9722222222222223,1.2916666666666667,6.75,5.402777777777778,10.11111111111111,21.65277777777778,38.666666666666664],"words":[{"text":"audience","weight":1.2188000000000003},{"text":"level","weight":1.2199999999999998},{"text":"genius","weight":1.136},{"text":"world","weight":2.2800000000000002},{"text":"script","weight":1.2288000000000001},{"text":"viewer","weight":1.2804000000000002},{"text":"premise","weight":1.1572000000000002},{"text":"elements","weight":0.9416000000000002},{"text":"story","weight":3.4347999999999996},{"text":"mind","weight":1.2959999999999998},{"text":"age","weight":1.1079999999999999},{"text":"ideas","weight":1.3312000000000002},{"text":"piece","weight":1.1079999999999999},{"text":"reality","weight":1.1572000000000002},{"text":"plot","weight":2.5536},{"text":"thought","weight":1.0340000000000003},{"text":"concept","weight":1.1572000000000002}]}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py controversy-divergence --example public.png
python evaluation/evaluate.py controversy-divergence --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/controversy-divergence.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
