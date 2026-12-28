# parallel-topics

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `parallel-topics` · **Catalog anchor** `d388bb4a0520-p005-f181a826e6:1`

ParallelTopics: A probabilistic approach to exploring document collections, p. 5, Fig. 6

**Drawing source**  [ParallelTopicsGlyph.vue](../../glyphs/parallel-topics/ParallelTopicsGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "minorShare": 0.03379318997511189
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py parallel-topics --example public.png
python evaluation/evaluate.py parallel-topics --reference target.png --index 0
~~~
