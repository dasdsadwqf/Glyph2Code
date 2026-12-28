# discussion-flows

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/discussion-flows/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `discussion-flows` · **Catalog anchor** `e63a0c1fc35d-p003-4c1923a5e4:1`

Discussion Flows: An Interactive Visualization for Analyzing Engagement in Multi-Party Meetings, p. 3, Fig. 2

**Drawing source**  [DiscussionFlowsGlyph.vue](DiscussionFlowsGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "topics": [
    {
      "slot": 0.0,
      "segments": [
        {
          "role": "grad",
          "duration": 0.132137
        },
        {
          "role": "professor",
          "duration": 0.030995
        },
        {
          "role": "grad",
          "duration": 0.057096
        }
      ]
    },
    {
      "slot": 1.00639,
      "segments": [
        {
          "role": "grad",
          "duration": 0.460033
        },
        {
          "role": "professor",
          "duration": 0.411093
        },
        {
          "role": "grad",
          "duration": 0.128874
        }
      ]
    },
    {
      "slot": 2.00479,
      "segments": [
        {
          "role": "professor",
          "duration": 0.026101
        },
        {
          "role": "grad",
          "duration": 0.008157
        }
      ]
    }
  ],
  "durationUnit": 613,
  "pitch": 62.6,
  "barWidth": 42.0,
  "panel": "week"
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs discussion-flows --example public.png
node evaluation/evaluate.mjs discussion-flows --reference target.png --index 0
~~~
