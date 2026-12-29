# matchpad-abstract

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/matchpad-abstract/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `matchpad-abstract` · **Catalog anchor** `9168c810025e-p004-576c2e1536:37`

MatchPad: Interactive Glyph-Based Visualization for Real-Time Sports Performance Analysis, p. 4, Fig. Table 1, panel Abstract Icon

**Drawing source**  [MatchpadGlyph.vue](../_shared/matchpad/MatchpadGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "event": "restart",
  "team": "home"
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs matchpad-abstract --example public.png
node evaluation/evaluate.mjs matchpad-abstract --reference target.png --index 0
~~~
