# synthux-docs-mock

Notion-style document service for the
[SynthUX](https://github.com/JacobFV/synthux) virtual internet. Renders
HTML pages backed by an in-memory store seeded with launch plans,
post-mortems, and an engineering handbook.

Vendored into the parent repo as
[`sim/services/docs-mock`](https://github.com/JacobFV/synthux/tree/main/sim/services/docs-mock).

## Run

```bash
node src/server.mjs                       # 127.0.0.1:5181
DOCS_MOCK_PORT=6181 node src/server.mjs   # override port
DOCS_MOCK_HOST=0.0.0.0 node src/server.mjs
```

Zero dependencies — pure Node 18+ stdlib.

## Routes

- `GET /healthz` — readiness check (`{ok: true, service: 'docs-mock'}`)
- `GET /` or `/index` — workspace index card grid
- `GET /<workspace>/<page>` — render a doc; supports nested paths like
  `/acme/post-mortems/2026-05-checkout-incident`

## Wiring

The synthux virtual-internet server reverse-proxies `/web/docs/*` to
this service so any OS sim's browser can navigate to
`<internet-url>/web/docs/acme/launch-plan` and embed the page.

See [`docs/services.md`](https://github.com/JacobFV/synthux/blob/main/docs/services.md)
in the parent repo for the full layout.
