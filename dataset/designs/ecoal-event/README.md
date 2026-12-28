# ecoal-event

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/ecoal-event/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `ecoal-event` · **Catalog anchor** `40927024dc30-p006-b5e9ac220e:1`

ECoalVis: Visual Analysis of Control Strategies in Coal-fired Power Plants, p. 6, Fig. 4, panel E

**Drawing source**  [ScoredEcoalEventGlyph.vue](ScoredEcoalEventGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "mode": "display",
    "stage": "orange",
    "icon": "fan",
    "name": "Damper",
    "eventKind": "control",
    "trend": "rising"
  },
  "context": {}
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs ecoal-event --example public.png
node evaluation/evaluate.mjs ecoal-event --reference target.png --index 0
~~~
