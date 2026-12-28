# parallel-topics

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `parallel-topics` · **Anchor** `d388bb4a0520-p005-f181a826e6:1`

ParallelTopics: A probabilistic approach to exploring document collections, p. 5, Fig. 6

**Drawing source**  [ParallelTopicsGlyph.vue](../../../dataset/glyphs/parallel-topics/ParallelTopicsGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "minorShare": 0.03379318997511189
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py parallel-topics --example public.png
python evaluation/evaluate.py parallel-topics --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/parallel-topics.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
