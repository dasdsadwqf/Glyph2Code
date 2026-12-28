# Reading the components

Start in the [design index](../) or [task index](../../benchmark/). Each entry points to its drawing component or a specific wrapper for the selected variant. Related Vue, TypeScript and geometry files live together. The [_shared](_shared/) directory contains dependencies used by several families. The [_adapters](_adapters/) directory maps the common record interface to older component interfaces.

For example, [SmartAdpGlyph.vue](smartadp/SmartAdpGlyph.vue) draws three layouts. [smartadp.ts](_shared/smartadp.ts) computes geometry and [task C](../designs/C/) selects a layout. [Complete.vue](../../examples/smartadp/Complete.vue) is a standalone submission for that task.

The readable files document the drawing logic. For exact scoring, the evaluator loads immutable programs by SHA-256 from the [runtime pack](https://github.com/dasdsadwqf/Glyph2Code/releases/tag/v1.1.0) using the selected variant’s [reference settings](../designs/C/reference.json). Some files refer to artwork that is not redistributed. See [local artwork](../../PROTOCOL.md#local-artwork) and [attribution](../../NOTICE).
