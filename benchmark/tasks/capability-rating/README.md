# capability-rating

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `capability-rating` · **Anchor** `091e4e05570d-p012-dfaf92edf5:1`

Active Gaze Labeling: Visualization for Trust Building, p. 12, Fig. Table 1

**Drawing source**  [CapabilityRatingGlyph.vue](../../../dataset/glyphs/capability-rating/CapabilityRatingGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "value": 3
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py capability-rating --example public.png
python evaluation/evaluate.py capability-rating --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/capability-rating.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
