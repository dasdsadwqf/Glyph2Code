# rnnvis-sequence

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/rnnvis-sequence/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `rnnvis-sequence` · **Catalog anchor** `a46cdc7b1548-p001-e3258cdfe1:1`

Understanding Hidden Memories of Recurrent Neural Networks, p. 1, Fig. 1

**Drawing source**  [RnnVisGlyph.vue](../_shared/rnn-vis/RnnVisGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{"clusters":[{"positive":0.055593310588281694,"negative":-0.4038456228923028,"upperChange":0.04884414380657503,"lowerChange":0.011869367148519928},{"positive":0.25746366379395347,"negative":-0.0961462914390518,"upperChange":0.18903741100834204,"lowerChange":0.10364505886761197},{"positive":0.2338118997377088,"negative":-0.16279448596840673,"upperChange":-0.1170992170706214,"lowerChange":-0.14919123592403416},{"positive":0.14210109057920997,"negative":-0.20825231230402114,"upperChange":0.015124539018281499,"lowerChange":-0.1273382373242353},{"positive":0.34439939258879443,"negative":-0.06898120575068531,"upperChange":0.204076360265841,"lowerChange":0.007776243911097087},{"positive":0.17579860768730154,"negative":-0.10426627487329165,"upperChange":0.1387575679886406,"lowerChange":0.1322030488887136},{"positive":0.2076338572583667,"negative":-0.10111601948448931,"upperChange":0.021360167235292958,"lowerChange":-0.03920425187843887},{"positive":0.106365984972489,"negative":-0.2497716291636263,"upperChange":-0.08956968465892283,"lowerChange":-0.1804245962095963},{"positive":0.12427633265624075,"negative":-0.14481925572406176,"upperChange":0.027892598655018044,"lowerChange":-0.04447492456662788},{"positive":0.05994320310805214,"negative":-0.07785078983177865,"upperChange":0.004498984361133571,"lowerChange":-0.018980219693533435}]}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs rnnvis-sequence --example public.png
node evaluation/evaluate.mjs rnnvis-sequence --reference target.png --index 0
~~~
