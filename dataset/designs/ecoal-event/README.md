# ecoal-event

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/ecoal-event/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `ecoal-event` · **Catalog anchor** `40927024dc30-p006-b5e9ac220e:1`

ECoalVis: Visual Analysis of Control Strategies in Coal-fired Power Plants, p. 6, Fig. 4, panel E

**Drawing source**  [ScoredEcoalEventGlyph.vue](ScoredEcoalEventGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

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

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs ecoal-event --example public.png
node evaluation/evaluate.mjs ecoal-event --reference target.png --index 0
~~~
