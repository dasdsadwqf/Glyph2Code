# copycat-call

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/copycat-call/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `copycat-call` · **Catalog anchor** `38d351e3fddb-p005-5057801249:1`

Visualization for Diagnostic Review of Copy Number Variants in Complex DNA Sequencing Data, p. 5, Fig. 3

**Drawing source**  [CopycatGlyph.vue](CopycatGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "geneCovered": true,
  "exonFraction": 0.042222222222222036,
  "coverage": [
    0.25267320552690437,
    0.19005582719781405,
    -0.04697331264654008,
    0.12431952842317039,
    0.10392459721581411
  ],
  "present": [
    false,
    true,
    true,
    true,
    false,
    false,
    false,
    true
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs copycat-call --example public.png
node evaluation/evaluate.mjs copycat-call --reference target.png --index 0
~~~
