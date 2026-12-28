# fast-hardi-odf

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/fast-hardi-odf/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `fast-hardi-odf` · **Catalog anchor** `f1afce90abff-p003-f71132b6f6:3`

Fast HARDI Uncertainty Quantification and Visualization with Spherical Sampling, p. 3, Fig. 2, panel 2(c)

**Drawing source**  [OdfDiagramGlyph.vue](OdfDiagramGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{"models":[{"color":"#58595b","lobes":[{"angle":0.1795,"near":1.4087,"far":16.9378,"width":8.23599},{"angle":268.5337,"near":1.044,"far":14.3615,"width":9.60419},{"angle":179.4344,"near":1.43791,"far":16.96701,"width":8.23599},{"angle":90.8898,"near":1.13595,"far":14.45349,"width":9.60419}]}],"residuals":[{"angle":269.8284,"near":14.52491,"far":17.19549},{"angle":89.748,"near":14.45592,"far":17.12649},{"angle":60.7293,"near":8.12751,"far":10.71345},{"angle":330.381,"near":7.05919,"far":8.93521},{"angle":238.8649,"near":8.44391,"far":10.57645},{"angle":32.645,"near":4.37568,"far":6.32011},{"angle":210.3545,"near":3.74679,"far":5.69249},{"angle":298.5102,"near":4.77859,"far":8.69918},{"angle":118.5383,"near":4.87504,"far":8.88823},{"angle":150.1112,"near":7.22891,"far":9.10455},{"angle":179.7579,"near":15.00176,"far":16.91322},{"angle":0.0797,"near":14.98016,"far":16.89185}]}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs fast-hardi-odf --example public.png
node evaluation/evaluate.mjs fast-hardi-odf --reference target.png --index 0
~~~
