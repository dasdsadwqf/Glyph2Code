# demowiz-action

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `demowiz-action` · **Catalog anchor** `b89a7a6f2941-p004-47899680ab:3`

DemoWiz: re-performing software demonstrations for a live presentation, p. 4, Fig. 3

**Drawing source**  [DemoWizActionGlyph.vue](../../glyphs/demo-wiz-action/DemoWizActionGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py demowiz-action --example public.png
python evaluation/evaluate.py demowiz-action --reference target.png --index 0
~~~
