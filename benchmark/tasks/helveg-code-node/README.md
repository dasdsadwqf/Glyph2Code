# helveg-code-node

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `helveg-code-node` · **Anchor** `c0481de4a2df-p006-6b0fced197:2`

Helveg: Diagrams for Software Documentation, p. 6, Fig. 3, panel B

**Drawing source**  [HelvegCodeNodeGlyph.vue](../../../dataset/glyphs/helveg-code-node/HelvegCodeNodeGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "staticClass": true,
  "staticMemberCount": 10,
  "collapsed": true,
  "descendantSeverity": "warning"
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py helveg-code-node --example public.png
python evaluation/evaluate.py helveg-code-node --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/helveg-code-node.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
