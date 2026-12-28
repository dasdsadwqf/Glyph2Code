# demowiz-action

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `demowiz-action` · **Anchor** `b89a7a6f2941-p004-47899680ab:3`

DemoWiz: re-performing software demonstrations for a live presentation, p. 4, Fig. 3

**Drawing source**  [DemoWizActionGlyph.vue](../../../dataset/glyphs/demo-wiz-action/DemoWizActionGlyph.vue)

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py demowiz-action --example public.png
python evaluation/evaluate.py demowiz-action --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/demowiz-action.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
