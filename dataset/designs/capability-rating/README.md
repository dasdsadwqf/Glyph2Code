# capability-rating

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/capability-rating/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `capability-rating` · **Catalog anchor** `091e4e05570d-p012-dfaf92edf5:1`

Active Gaze Labeling: Visualization for Trust Building, p. 12, Fig. Table 1

**Drawing source**  [CapabilityRatingGlyph.vue](CapabilityRatingGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "value": 3
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs capability-rating --example public.png
node evaluation/evaluate.mjs capability-rating --reference target.png --index 0
~~~
