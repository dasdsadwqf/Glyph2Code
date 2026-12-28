# SmartAdP · one component, three layouts

| [C](../../dataset/designs/C/) | [D](../../dataset/designs/D/) | [E](../../dataset/designs/E/) |
|---|---|---|
| ![C](../../dataset/designs/C/public-example/example.png) | ![D](../../dataset/designs/D/public-example/example.png) | ![E](../../dataset/designs/E/public-example/example.png) |

The three designs share [the Vue component](../../dataset/designs/_shared/smartadp/SmartAdpGlyph.vue) and [geometry functions](../../dataset/designs/_shared/smartadp.ts). For task C the record specifies weekday reach, weekend reach, speed and relative cost. The layout and disk color are fixed. [See the example and field definitions](../../dataset/designs/C/public-example/contract.json).

[Complete.vue](Complete.vue) packages the reference geometry for C in one submission. [Incomplete.vue](Incomplete.vue) omits the reach rulers. These are demonstration files. Neither contributes to the published method comparison.

After [installing the evaluator](../../README.md#render-a-component), run both on the same inputs from the repository root.

~~~sh
node evaluation/evaluate.mjs C --vue examples/smartadp/Complete.vue --vue examples/smartadp/Incomplete.vue
~~~
