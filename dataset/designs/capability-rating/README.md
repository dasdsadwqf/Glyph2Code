# capability-rating

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `capability-rating` · **Catalog anchor** `091e4e05570d-p012-dfaf92edf5:1`

Active Gaze Labeling: Visualization for Trust Building, p. 12, Fig. Table 1

**Drawing source**  [CapabilityRatingGlyph.vue](../../glyphs/capability-rating/CapabilityRatingGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "value": 3
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py capability-rating --example public.png
python evaluation/evaluate.py capability-rating --reference target.png --index 0
~~~
