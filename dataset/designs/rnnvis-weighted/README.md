# rnnvis-weighted

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/rnnvis-weighted/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `rnnvis-weighted` · **Catalog anchor** `a46cdc7b1548-p007-9d77278674:2`

Understanding Hidden Memories of Recurrent Neural Networks, p. 7, Fig. 6, panel b

**Drawing source**  [RnnVisGlyph.vue](../_shared/rnn-vis/RnnVisGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{"weighted":[{"weight":0.056657191509075944,"prior":0.5047906385675014,"change":0.052099205161682226,"retained":0.43863731508011156,"color":"#1d78b5"},{"weight":0.07332527513689077,"prior":0.541785959668659,"change":0.09880887455225176,"retained":0.3783996101528302,"color":"#aec7e8"},{"weight":0.0766517454497065,"prior":0.4616075087863156,"change":0.18853548879853535,"retained":0.3676202876535619,"color":"#f57f20"},{"weight":0.08333887796391308,"prior":0.47202063465391564,"change":0.06524059772975066,"retained":0.4471040473110331,"color":"#fcbb78"},{"weight":0.08500257517286926,"prior":0.4946103872201174,"change":0.04524588669206826,"retained":0.30606520722881964,"color":"#2da248"},{"weight":0.08666596434679323,"prior":0.5942178427163642,"change":-0.08071073549998022,"retained":0.37274436557893875,"color":"#9ed089"},{"weight":0.09165582383353293,"prior":0.5032270525031932,"change":0.27603300719092494,"retained":0.42613678373382624,"color":"#d72a29"},{"weight":0.0949832182514453,"prior":0.5118437177862689,"change":-0.003127172128616351,"retained":0.311030899750934,"color":"#f69797"},{"weight":0.09664660742536928,"prior":0.4566837220556351,"change":0.21505084041980868,"retained":0.42857097325276017,"color":"#9268ac"},{"weight":0.2550068014135112,"prior":0.5498370725454956,"change":0.001231062195824985,"retained":0.3925638702663526,"color":"#c5b0d6"}]}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs rnnvis-weighted --example public.png
node evaluation/evaluate.mjs rnnvis-weighted --reference target.png --index 0
~~~
