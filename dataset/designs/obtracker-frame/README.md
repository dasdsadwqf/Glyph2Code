# obtracker-frame

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/obtracker-frame/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `obtracker-frame` · **Catalog anchor** `dbd37dd56788-p007-927e756a08:1`

OBTracker: Visual Analytics of Off-ball Movements in Basketball, p. 7, Fig. 7, panel B

**Drawing source**  [ObTrackerFrameGlyph.vue](ObTrackerFrameGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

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

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs obtracker-frame --example public.png
node evaluation/evaluate.mjs obtracker-frame --reference target.png --index 0
~~~
