# slinterpreter-rank

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/slinterpreter-rank/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `slinterpreter-rank` · **Catalog anchor** `7d835d56fd7d-p006-2e04bd3c62:2`

SLInterpreter: An Exploratory and Iterative Human-AI Collaborative System for GNN-based Synthetic Lethal Prediction, p. 6, Fig. 4, panel C

**Drawing source**  [SlInterpreterGlyph.vue](SlInterpreterGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "sweepFraction": 0.6071754067325201,
  "status": "predicted"
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs slinterpreter-rank --example public.png
node evaluation/evaluate.mjs slinterpreter-rank --reference target.png --index 0
~~~
