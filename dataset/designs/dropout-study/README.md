# dropout-study

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/dropout-study/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `dropout-study` · **Catalog anchor** `71d3e58d2fd6-p006-8586a5a061:1`

DropoutSeer: Visualizing learning patterns in Massive Open Online Courses for dropout reasoning and prediction, p. 6, Fig. 4, panel a

**Drawing source**  [DropoutStudyGlyph.vue](DropoutStudyGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "watched": [
    {
      "from": 0.0,
      "to": 0.5819935691318328
    },
    {
      "from": 0.639871382636656,
      "to": 0.7138263665594855
    },
    {
      "from": 0.7781350482315113,
      "to": 1.0
    }
  ],
  "events": [
    {
      "kind": "rewatch",
      "at": 0.39228295819935693,
      "target": 0.1189710610932476
    },
    {
      "kind": "pause",
      "at": 0.454983922829582
    },
    {
      "kind": "pause",
      "at": 0.48231511254019294
    },
    {
      "kind": "pause",
      "at": 0.5088424437299035
    },
    {
      "kind": "pause",
      "at": 0.5385852090032154
    },
    {
      "kind": "skip",
      "at": 0.5755627009646302,
      "target": 0.6495176848874598
    },
    {
      "kind": "skip",
      "at": 0.7138263665594855,
      "target": 0.7877813504823151
    }
  ]
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs dropout-study --example public.png
node evaluation/evaluate.mjs dropout-study --reference target.png --index 0
~~~
