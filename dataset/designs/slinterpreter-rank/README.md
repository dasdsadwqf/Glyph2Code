# slinterpreter-rank

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `slinterpreter-rank` · **Catalog anchor** `7d835d56fd7d-p006-2e04bd3c62:2`

SLInterpreter: An Exploratory and Iterative Human-AI Collaborative System for GNN-based Synthetic Lethal Prediction, p. 6, Fig. 4, panel C

**Drawing source**  [SlInterpreterGlyph.vue](../../glyphs/sl-interpreter/SlInterpreterGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "sweepFraction": 0.6071754067325201,
  "status": "predicted"
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py slinterpreter-rank --example public.png
python evaluation/evaluate.py slinterpreter-rank --reference target.png --index 0
~~~
