# demowiz-action

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/demowiz-action/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `demowiz-action` · **Catalog anchor** `b89a7a6f2941-p004-47899680ab:3`

DemoWiz: re-performing software demonstrations for a live presentation, p. 4, Fig. 3

**Drawing source**  [DemoWizActionGlyph.vue](DemoWizActionGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs demowiz-action --example public.png
node evaluation/evaluate.mjs demowiz-action --reference target.png --index 0
~~~
