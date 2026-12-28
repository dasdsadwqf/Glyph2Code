# flow-detail

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/flow-detail/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `flow-detail` · **Catalog anchor** `c9dc32cfb64b-p003-1a511607e9:1`

Flow Radar Glyphs—Static Visualization of Unsteady Flow with Uncertainty, p. 3, Fig. 4, panel a

**Drawing source**  [FlowDetailGlyph.vue](FlowDetailGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{"records":[{"time":0,"vectors":[[-0.9688901468876527,0.6841604455386805],[-1.317072383397536,0.23566229949853357],[-0.991703623784451,-0.23892543749499984],[-1.7424133043421208,0.942433017665627]]},{"time":0.4692135410917402,"vectors":[[-0.24286248303946323,-1.9642008947971048],[-1.4589735623351454,-0.8774327920289973],[0.2558393029186403,-0.8051319487074156],[0.049998044324922386,0.08364454193546988],[1.5705700205765374,-0.35138411557725036]]},{"time":1,"vectors":[[0.6894777655894289,-0.5813877850429776],[0.1130558922885001,1.2511645820875277],[-0.2023359197939536,-1.4969463374759386],[-1.432115474083373,0.357878194539762]]}],"velocityOptions":{"timeDomain":[0,1],"radiusMode":"time","speedReference":0.5219808979192557}}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs flow-detail --example public.png
node evaluation/evaluate.mjs flow-detail --reference target.png --index 0
~~~
