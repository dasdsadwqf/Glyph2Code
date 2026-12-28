# moment-kurtosis

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `moment-kurtosis` · **Anchor** `32e928484015-p004-f2f047574f:4`

Visualizing Summary Statistics and Uncertainty, p. 4, Fig. 5, panel b

**Drawing source**  [MomentKurtosisAnchored.vue](../../../dataset/glyphs/moment-kurtosis/MomentKurtosisAnchored.vue)

**Public record**  Open the full example field in [contract.json](contract.json). The record is too long to display here.

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py moment-kurtosis --example public.png
python evaluation/evaluate.py moment-kurtosis --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/moment-kurtosis.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
