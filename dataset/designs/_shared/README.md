# Shared implementations

[Designs](../) · [Design index](../index.json) · [Interface adapters](_adapters/)

A source file may implement more than one design. For example, [SmartAdP](smartadp/SmartAdpGlyph.vue) uses [geometry helpers](smartadp.ts) and different layout settings for [C](../C/), [D](../D/) and [E](../E/). Each design retains its own input specification and example. [DFSeer](df-seer/) includes a common display adjustment.

The readable source illustrates the encoding. Exact scoring uses the versioned runtime bundle and settings specified by the task. See [local artwork](../../../PROTOCOL.md#local-artwork) and [attribution](../../../NOTICE).
