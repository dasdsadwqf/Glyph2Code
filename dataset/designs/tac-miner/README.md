# tac-miner

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/tac-miner/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `tac-miner` · **Catalog anchor** `a34ba5f72e3f-p007-6418698485:1`

Tac-Miner: Visual Tactic Mining for Multiple Table Tennis Matches, p. 7, Fig. 5

**Drawing source**  [TacMinerGlyph.vue](TacMinerGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "id": "benchmark-stroke",
  "player": null,
  "placement": {
    "kind": "cell",
    "row": 1,
    "column": 0
  }
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs tac-miner --example public.png
node evaluation/evaluate.mjs tac-miner --reference target.png --index 0
~~~
