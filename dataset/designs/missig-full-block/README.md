# missig-full-block

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/missig-full-block/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `missig-full-block` · **Catalog anchor** `47c9e6fc3072-p009-36b7c034d7:1`

To Explore What Isn't There—Glyph-Based Visualization for Analysis of Missing Values, p. 9, Fig. 9

**Drawing source**  [MissiGlyph.vue](../_shared/missi/MissiGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "selected": true,
  "missing": 0.11659,
  "joint": null,
  "recorded": [
    0.073,
    0.0943,
    0.0943,
    0.1063,
    0.1887,
    0.1887,
    0.1887,
    0.261,
    0.3396,
    0.3396,
    0.3396,
    0.4277,
    0.4717,
    0.4717,
    0.4717,
    0.5546,
    0.5849,
    0.5849,
    0.5849,
    0.4606,
    0.6604,
    0.6604,
    0.6604,
    0.4971,
    0.4717,
    0.4717,
    0.4717,
    0.2599,
    0.3396,
    0.3396,
    0.3396,
    0.1263,
    0.1887,
    0.1887,
    0.1887,
    0.1039,
    0.0943,
    0.0943,
    0.0943,
    0.0
  ],
  "conditional": null
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs missig-full-block --example public.png
node evaluation/evaluate.mjs missig-full-block --reference target.png --index 0
~~~
