# Try a custom generator offline

The [circles example](index.mjs) adds a question about circular marks to Direct Vue. It reuses the original JSON parser and writes the same type of Vue submission during a generation run.

From the repository root after `npm ci`, run the following command.

```sh
node --import ./examples/custom-method/index.mjs experiments/generate.mjs --task C --method circles
```

The default run builds one request, prints `dryRun: true` and the request digest, and sends nothing. Compare it with `npm run generate -- --task C --method direct`. The digests should differ. The example has its own ID and leaves `--method all` limited to the seven paper methods.

To try a new instruction, copy the example directory next to this one, change the method ID and prompt, then update the import path and `--method` value. The [registry reference](../../experiments/methods/) also covers two-stage methods and draft reuse.

Only preload modules you trust. They run inside the generator process. If you opt into a paid run, keep the same module and ID loaded whenever you resume that ledger. Review the [generation protocol](../../PROTOCOL.md#generation-and-resumption) before making any paid request.
