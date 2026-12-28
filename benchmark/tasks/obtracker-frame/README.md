# obtracker-frame

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `obtracker-frame` · **Anchor** `dbd37dd56788-p007-927e756a08:1`

OBTracker: Visual Analytics of Off-ball Movements in Basketball, p. 7, Fig. 7, panel B

**Drawing source**  [ObTrackerFrameGlyph.vue](../../../dataset/glyphs/ob-tracker-frame/ObTrackerFrameGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "top": {
    "passing": 0.35111111111111104,
    "shooting": 0.8061111111111106
  },
  "bottom": {
    "passing": 0.8847222222222222,
    "shooting": 0.5544444444444442
  }
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py obtracker-frame --example public.png
python evaluation/evaluate.py obtracker-frame --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/obtracker-frame.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
