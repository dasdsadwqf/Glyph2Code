# infuse-outward

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `infuse-outward` · **Anchor** `8cca9ad4f02f-p005-9ce547faa4:2`

INFUSE: Interactive Feature Selection for Predictive Modeling of High Dimensional Data, p. 5, Fig. 5, panel b

**Drawing source**  [InfuseGlyph.vue](../../../dataset/glyphs/infuse/InfuseGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{"models":[{"name":"Information Gain","folds":[0.4072136,0.4226713,0.546419,0.4845592,0.438141,0.3299027,0.505157,null,0.5567228,0.4587599]},{"name":"Fisher Score","folds":[0.8247569,0.8453835,0.8814473,0.8092976,0.7938256,0.8505573,0.8608341,0.7422855,0.8299089,0.8556855]},{"name":"Relative Risk","folds":[null,null,null,null,null,null,null,null,null,null]},{"name":"Odds Ratio","folds":[null,null,null,null,null,null,null,null,null,null]}],"featureColor":"#6a3d9a"}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py infuse-outward --example public.png
python evaluation/evaluate.py infuse-outward --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/infuse-outward.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
