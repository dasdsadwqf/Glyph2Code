# infuse-outward

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/infuse-outward/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `infuse-outward` · **Catalog anchor** `8cca9ad4f02f-p005-9ce547faa4:2`

INFUSE: Interactive Feature Selection for Predictive Modeling of High Dimensional Data, p. 5, Fig. 5, panel b

**Drawing source**  [InfuseGlyph.vue](../_shared/infuse/InfuseGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{"models":[{"name":"Information Gain","folds":[0.4072136,0.4226713,0.546419,0.4845592,0.438141,0.3299027,0.505157,null,0.5567228,0.4587599]},{"name":"Fisher Score","folds":[0.8247569,0.8453835,0.8814473,0.8092976,0.7938256,0.8505573,0.8608341,0.7422855,0.8299089,0.8556855]},{"name":"Relative Risk","folds":[null,null,null,null,null,null,null,null,null,null]},{"name":"Odds Ratio","folds":[null,null,null,null,null,null,null,null,null,null]}],"featureColor":"#6a3d9a"}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs infuse-outward --example public.png
node evaluation/evaluate.mjs infuse-outward --reference target.png --index 0
~~~
