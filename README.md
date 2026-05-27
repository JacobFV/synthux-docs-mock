# docs-mock

Notion-style document service for the SynthUX virtual internet. Renders
HTML pages backed by an in-memory store seeded with launch plans,
post-mortems, and an engineering handbook.

## Run

```bash
node src/server.mjs                      # 127.0.0.1:5181
DOCS_MOCK_PORT=6181 node src/server.mjs  # override port
```

## Routes

- `GET /healthz` — readiness check
- `GET /` or `/index` — workspace index card grid
- `GET /<workspace>/<page>` — render a doc; supports nested paths like
  `/acme/post-mortems/2026-05-checkout-incident`

## Wiring

The synthux virtual internet reverse-proxies `/web/docs/*` to this
service so any OS sim's browser can navigate to
`<internet-url>/web/docs/acme/launch-plan` and embed the page.
