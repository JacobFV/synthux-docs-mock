#!/usr/bin/env node
// docs-mock — Notion-style document service for the SynthUX virtual internet.
// Pages live on an in-memory store keyed by /<workspace>/<page>.

import http from 'node:http';
import { renderPage, renderIndex } from './render.mjs';

const HOST = process.env.DOCS_MOCK_HOST || '127.0.0.1';
const PORT = parseInt(process.env.DOCS_MOCK_PORT || '5181', 10);

const PAGES = new Map();
seedDemoPages(PAGES);

function seedDemoPages(store) {
  store.set('acme/launch-plan', {
    title: 'Launch plan — Checkout v3',
    icon: '🚀',
    workspace: 'ACME',
    updated: '2 hours ago',
    blocks: [
      { type: 'h1', text: 'Launch plan — Checkout v3' },
      { type: 'callout', icon: 'ℹ️', text: 'Engineering target: 2026-06-03. Design freeze: 2026-05-29.' },
      { type: 'h2', text: 'Goals' },
      { type: 'todo', checked: true, text: 'Sign off design tokens for cart + checkout' },
      { type: 'todo', checked: true, text: 'Wire checkout total validation' },
      { type: 'todo', checked: false, text: 'Migrate Stripe webhooks to retry-on-5xx policy' },
      { type: 'todo', checked: false, text: 'Brief support team on new error states' },
      { type: 'h2', text: 'Owners' },
      { type: 'bullets', items: [
        'Eng: alice (lead), bob (review)',
        'Design: carol (lead), dave (mockups)',
        'Support: erika',
      ] },
      { type: 'h2', text: 'Open questions' },
      { type: 'callout', icon: '❓', text: 'Do we ship the rollout behind a feature flag or in one push? Carol prefers feature flag, eng leaning flag-less.' },
    ],
  });
  store.set('acme/post-mortems/2026-05-checkout-incident', {
    title: 'Post-mortem — Checkout outage 2026-05-12',
    icon: '🔥',
    workspace: 'ACME',
    updated: '3 days ago',
    blocks: [
      { type: 'h1', text: 'Post-mortem — Checkout outage 2026-05-12' },
      { type: 'callout', icon: '🔴', text: 'Severity: SEV-2 · Duration: 47 min · Customer impact: ~3.1% of carts unable to check out.' },
      { type: 'h2', text: 'Timeline (UTC)' },
      { type: 'bullets', items: [
        '14:02 — Bob deploys hotfix to inventory service',
        '14:04 — Checkout 500 errors spike to 8% (alert fires)',
        '14:07 — On-call (alice) acks, starts triage',
        '14:23 — Root cause identified: stale Redis pool after deploy',
        '14:49 — Pool restart rolls out, error rate returns to baseline',
      ] },
      { type: 'h2', text: 'What went well' },
      { type: 'bullets', items: [
        'Detection inside 2 minutes via SLO burn alert',
        'Runbook for Redis pool was up to date',
      ] },
      { type: 'h2', text: 'What didn\'t' },
      { type: 'bullets', items: [
        'Inventory deploy lacked a canary stage',
        'Status page update lagged the incident by 18 min',
      ] },
    ],
  });
  store.set('acme/eng-handbook', {
    title: 'Engineering handbook',
    icon: '📘',
    workspace: 'ACME',
    updated: 'last week',
    blocks: [
      { type: 'h1', text: 'Engineering handbook' },
      { type: 'p', text: 'Onboarding, principles, and operational guides for the ACME engineering team.' },
      { type: 'h2', text: 'Principles' },
      { type: 'bullets', items: [
        'Ship small, ship daily',
        'Reviews are conversations, not gates',
        'On-call writes the runbook',
      ] },
    ],
  });
}

function parseRequest(req) {
  const u = new URL(req.url, `http://${req.headers.host || HOST}`);
  return { path: u.pathname, query: u.searchParams };
}

const server = http.createServer((req, res) => {
  const { path } = parseRequest(req);

  if (path === '/healthz') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ ok: true, service: 'docs-mock' }));
    return;
  }

  if (path === '/' || path === '/index') {
    const list = Array.from(PAGES.entries()).map(([key, page]) => ({ key, ...page }));
    const html = renderIndex(list);
    res.writeHead(200, htmlHeaders());
    res.end(html);
    return;
  }

  const key = path.replace(/^\/+|\/+$/g, '');
  const page = PAGES.get(key);
  if (!page) {
    res.writeHead(404, { 'content-type': 'text/html' });
    res.end(notFound(key));
    return;
  }
  res.writeHead(200, htmlHeaders());
  res.end(renderPage({ key, ...page }));
});

function htmlHeaders() {
  return {
    'content-type': 'text/html; charset=utf-8',
    'content-security-policy': "frame-ancestors *",
    'x-frame-options': 'ALLOWALL',
    'cache-control': 'no-store',
  };
}

function notFound(key) {
  return `<!DOCTYPE html><html><body style="font-family:system-ui;color:#222;padding:60px">
<h1 style="font-size:48px;color:#888">404</h1>
<p>No doc at <code>/${key}</code>.</p>
<p><a href="/">Back to index</a></p>
</body></html>`;
}

server.listen(PORT, HOST, () => {
  console.log(`[docs-mock] http://${HOST}:${PORT}`);
});
