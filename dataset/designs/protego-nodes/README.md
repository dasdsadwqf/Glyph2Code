# protego-nodes

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/protego-nodes/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `protego-nodes` · **Catalog anchor** `cfd88a92cfce-p005-c935c2449b:1`

ProtEGOnist: Visual Analysis of Interactions in Small World Networks Using Ego-graphs, p. 5, Fig. 3

**Drawing source**  [ProtegoGlyph.vue](../_shared/protego/ProtegoGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "relativeSize": 0.58930244,
  "innerDegrees": [
    0.9102221711703951,
    0.7541950243612938,
    0.7667442016291914,
    0.8689467688979506,
    0.7261675712412294,
    0.6256114253989221,
    0.5934104854071542,
    0.7110626118752932
  ],
  "outerDegrees": [
    0.6389455245096631,
    0.5354985689534695,
    0.7468052723774516,
    0.73978883687984,
    0.7626568647158487,
    0.6777895835128124,
    0.693267859364979,
    0.9102221711703951,
    0.817352516057395,
    0.4715848720673118,
    0.7988589916625984,
    0.4315825747350889,
    0.6788616718835253,
    0.8081057538599967,
    0.5354985689534695,
    0.7117613837597756
  ]
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs protego-nodes --example public.png
node evaluation/evaluate.mjs protego-nodes --reference target.png --index 0
~~~
