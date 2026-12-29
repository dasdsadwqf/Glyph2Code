# demowiz-action

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/demowiz-action/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `demowiz-action` · **Catalog anchor** `b89a7a6f2941-p004-47899680ab:3`

DemoWiz: re-performing software demonstrations for a live presentation, p. 4, Fig. 3

**Drawing source**  [DemoWizActionGlyph.vue](DemoWizActionGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "record": {
    "from": [
      243.78002328931026,
      138.27104325011575
    ],
    "to": [
      317.7382989603289,
      127.05225897402231
    ],
    "kind": "guide",
    "timestamp": 86.89918566193234,
    "nextTimestamp": null
  },
  "context": {}
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs demowiz-action --example public.png
node evaluation/evaluate.mjs demowiz-action --reference target.png --index 0
~~~
