# graph-set-relation

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `graph-set-relation` · **Anchor** `b7227eb66d38-p004-7021473dfb:1`

Visual Analysis of Set Relations in a Graph, p. 4, Fig. 2, panel a

**Drawing source**  [GraphSetRelationGlyph.vue](../../../dataset/glyphs/graph-set-relation/GraphSetRelationGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{"points":[{"distance":0.41662944418263487,"overlap":0.4511504012074596},{"distance":0.32497861648573495,"overlap":0.6146200983169561},{"distance":0.37075936001219595,"overlap":0.8634103263944896},{"distance":0.08557864012657773,"overlap":0.2712855685741769},{"distance":0.41663202284626627,"overlap":0.5659457437529617},{"distance":0.15223457612474497,"overlap":0.18688989435780318},{"distance":0.08567404264135879,"overlap":0.16334843948805672},{"distance":0.08566794800848417,"overlap":0.0854108978367773},{"distance":0.17707227929536365,"overlap":0.09725052150265663},{"distance":0.3250095986422201,"overlap":0.45112787539157123},{"distance":0.5793093474006179,"overlap":0.2713149000156491},{"distance":0.6708109412386487,"overlap":0.16348784734659383},{"distance":0.8805458625149399,"overlap":0.23847256113910795},{"distance":0.8807106237136583,"overlap":0.07366456167969078},{"distance":0.8349702813037637,"overlap":0.21230689228589986},{"distance":0.1770835235964751,"overlap":0.260932761835442},{"distance":0.13139499441288913,"overlap":0.07356531570994564}]}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py graph-set-relation --example public.png
python evaluation/evaluate.py graph-set-relation --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/graph-set-relation.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
