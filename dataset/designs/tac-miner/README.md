# tac-miner

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/tac-miner/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `tac-miner` · **Catalog anchor** `a34ba5f72e3f-p007-6418698485:1`

Tac-Miner: Visual Tactic Mining for Multiple Table Tennis Matches, p. 7, Fig. 5

**Drawing source**  [TacMinerGlyph.vue](TacMinerGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs tac-miner --example public.png
node evaluation/evaluate.mjs tac-miner --reference target.png --index 0
~~~
