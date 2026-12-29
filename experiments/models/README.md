# Model settings

[config.json](config.json) lists the model IDs in the original generation order. The first model, `qwen3.8-flash`, is the CLI default. The [English results](../configs/english.json) have their own fixed display order.

All four profiles use seed 3407 and temperature 0. Each stage allows 4,096 visible completion tokens. GLM enables thinking with low reasoning effort and allows 12,288 total completion tokens. The [DashScope adapter](dashscope.mjs) checks the provider model, request ID and token counts before the method parser sees the reply. A recognized JSON-generation abort consumes the full reservation.

Run an offline check from the repository root.

```sh
npm run generate -- --task C --model all --method direct
```

This builds four first-stage requests without sending them. Keep credentials out of the config and repository. The [generation protocol](../../PROTOCOL.md#generation-and-resumption) describes explicit paid controls, environment variables and checkpoint recovery.
