# mcda-mixed

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `mcda-mixed` · **Anchor** `f808b556a873-p008-d57d28e73d:4`

Multi-Criteria Decision Analysis for Aiding Glyph Design, p. 8, Fig. 7, panel d

**Drawing source**  [McdaGlyph.vue](../../../dataset/glyphs/mcda/McdaGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{"values":[0.45075,0.82532,0.32484,0.19998,0.70046],"trend":[[0.00106,0.30688],[0.1052,0.56878],[0.13836,0.33069],[0.19991,0.59259],[0.22354,0.44973],[0.25194,0.66402],[0.2851,0.47355],[0.394,0.56878],[0.4224,0.40212],[0.52654,0.30688],[0.60705,0.16402],[0.70176,0.23545],[0.7112,0.37831],[0.73959,0.44973],[0.79638,0.40212],[0.95265,0.59259],[1.0,0.87831]],"filled":[0,0,1,1],"circle":[0.49705,0.99939]}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py mcda-mixed --example public.png
python evaluation/evaluate.py mcda-mixed --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/mcda-mixed.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
