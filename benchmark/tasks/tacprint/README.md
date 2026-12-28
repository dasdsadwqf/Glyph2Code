# tacprint

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `tacprint` · **Anchor** `ef2ef4c8511d-p007-b56870d032:6`

TacPrint: Visualizing the Biomechanical Fingerprint in Table Tennis, p. 7, Fig. 5, panel F

**Drawing source**  [TacPrintFig5fScoped.vue](../../../dataset/glyphs/tacprint/TacPrintFig5fScoped.vue)

**Public record**  Open the full example field in [contract.json](contract.json). The record is too long to display here.

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py tacprint --example public.png
python evaluation/evaluate.py tacprint --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/tacprint.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
