# moment-detail

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/moment-detail/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `moment-detail` · **Catalog anchor** `32e928484015-p004-ae996d4920:1`

Visualizing Summary Statistics and Uncertainty, p. 4, Fig. 4

**Drawing source**  [MomentSummaryGlyph.vue](../_shared/moment-summary/MomentSummaryGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{"bins":[{"low":0.031476774973849375,"high":0.1323849372384932,"density":15.617053985595703},{"low":0.1323849372384932,"high":0.2331380753138067,"density":16.873279571533203},{"low":0.2331380753138067,"high":0.3340585774058583,"density":17.715728759765625},{"low":0.3340585774058583,"high":0.4348117154811718,"density":16.72896957397461},{"low":0.4348117154811718,"high":0.5357322175732215,"density":17.933895111083984},{"low":0.5357322175732215,"high":0.636485355648535,"density":17.045387268066406},{"low":0.636485355648535,"high":0.7374058577405858,"density":18.36237335205078},{"low":0.7374058577405858,"high":0.8381589958158993,"density":17.605724334716797},{"low":0.8381589958158993,"high":0.9390307310734832,"density":16.84417724609375}],"statistics":{"low":null,"q1":null,"median":0.6389451286283996,"q3":null,"high":null,"mean":0.3258138361336297,"sigma":null,"skew":null,"kurtosis":null,"tailing":null}}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs moment-detail --example public.png
node evaluation/evaluate.mjs moment-detail --reference target.png --index 0
~~~
