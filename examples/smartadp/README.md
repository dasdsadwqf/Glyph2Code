# SmartAdP · one component, three layouts

| [C](../../benchmark/tasks/C/) | [D](../../benchmark/tasks/D/) | [E](../../benchmark/tasks/E/) |
|---|---|---|
| ![C](../../benchmark/tasks/C/example.png) | ![D](../../benchmark/tasks/D/example.png) | ![E](../../benchmark/tasks/E/example.png) |

The three designs share [the Vue component](../../dataset/glyphs/smartadp/SmartAdpGlyph.vue) and [geometry functions](../../dataset/glyphs/_shared/smartadp.ts). For task C the record specifies weekday reach, weekend reach, speed and relative cost. The layout and disk color are fixed. [See the example and field definitions](../../benchmark/tasks/C/contract.json).

[Complete.vue](Complete.vue) packages the reference geometry for C in one submission. [Incomplete.vue](Incomplete.vue) omits the reach rulers. These are demonstration files. Neither contributes to the published method comparison.

After [installing the evaluator](../../README.md#render-a-component), run both on the same inputs from the repository root.

~~~sh
python evaluation/evaluate.py C --vue examples/smartadp/Complete.vue
python evaluation/evaluate.py C --vue examples/smartadp/Incomplete.vue
~~~
