# modal-cell

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `modal-cell` · **Anchor** `e21b26fa58c5-p003-fd03b77c6d:1`

Visualizing Transportation Flows with Mode Split using Glyphs, p. 3, Fig. 3, panel A

**Drawing source**  [ModalCellGlyph.vue](../../../dataset/glyphs/modal-cell/ModalCellGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{"record":{"id":"input","flows":[[[1,2,3],[3,4,5],[5,6,7]],[[4,6,8],[6,8,10],[8,10,12]],[[7,10,1],[9,12,3],[11,2,5]],[[10,2,6],[12,4,8],[2,6,10]],[[1,6,11],[3,8,1],[5,10,3]],[[4,10,4],[6,12,6],[8,2,8]],[[7,2,9],[9,4,11],[11,6,1]],[[10,6,2],[12,8,4],[2,10,6]],[[1,10,7],[3,12,9],[5,2,11]],[[4,2,12],[6,4,2],[8,6,4]],[[7,6,5],[9,8,7],[11,10,9]],[[10,10,10],[12,12,12],[2,2,2]]]},"context":{"mode":"embedded"}}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py modal-cell --example public.png
python evaluation/evaluate.py modal-cell --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/modal-cell.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
