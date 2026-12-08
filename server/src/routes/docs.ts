import { Router } from 'express'
import { OPENAPI_SPEC } from '../lib/openapi'

const router = Router()

// GET /api/docs.json - raw OpenAPI 3.0.3 JSON specification
router.get('/docs.json', (_req, res) => {
  res.json(OPENAPI_SPEC)
})

// GET /api/docs - self-hosted interactive API explorer matching EngiRate editorial palette
router.get('/docs', (_req, res) => {
  const endpoints = Object.entries(OPENAPI_SPEC.paths).flatMap(([routePath, methods]) =>
    Object.entries(methods as Record<string, any>).map(([method, spec]) => ({
      method: method.toUpperCase(),
      path: routePath,
      tag: spec.tags?.[0] || 'General',
      summary: spec.summary || '',
      parameters: spec.parameters || [],
      responses: spec.responses || {},
    }))
  )

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>EngiRate API — OpenAPI 3.0 Reference</title>
  <style>
    :root { --bg:#FAF8F5; --card:#FFFFFF; --border:#E6E2DA; --text:#141414; --muted:#666660; --accent:#D97706; }
    * { box-sizing: border-box; }
    body { margin:0; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; background:var(--bg); color:var(--text); line-height:1.5; }
    .wrap { max-width: 960px; margin: 0 auto; padding: 32px 20px 64px; }
    header { border-bottom:1px solid var(--border); padding-bottom:18px; margin-bottom:24px; display:flex; justify-content:space-between; flex-wrap:wrap; gap:12px; align-items:flex-end; }
    h1 { font-family: Georgia, serif; font-size: 32px; margin: 0; }
    .sub { color: var(--muted); font-size: 13px; margin-top: 6px; }
    .btn { display:inline-block; padding:8px 12px; border:1px solid var(--text); background:#0A0A0A; color:#FAF8F5; text-decoration:none; font-size:12px; border-radius:2px; cursor:pointer; }
    .btn-ghost { background:#FFFFFF; color:var(--text); border-color:var(--border); }
    .endpoint { background:var(--card); border:1px solid var(--border); border-radius:2px; padding:14px 16px; margin-bottom:12px; }
    .row { display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; }
    .left { display:flex; align-items:center; gap:10px; flex-wrap:wrap; }
    .badge { font-weight:700; font-size:11px; padding:2px 8px; border-radius:2px; border:1px solid; }
    .GET { color:#15803D; border-color:#15803D; background:#F0FDF4; }
    .POST { color:#B45309; border-color:#D97706; background:#FFFBEB; }
    .PATCH { color:#1D4ED8; border-color:#2563EB; background:#EFF6FF; }
    .DELETE { color:#B91C1C; border-color:#DC2626; background:#FEF2F2; }
    .path { font-weight:700; font-size:13px; }
    .tag { font-size:10px; color:var(--muted); text-transform:uppercase; border:1px solid var(--border); padding:2px 6px; border-radius:2px; }
    .summary { color:var(--muted); font-size:12px; margin-top:6px; }
    pre { background:#0A0A0A; color:#FAF8F5; padding:12px; border-radius:2px; font-size:11px; overflow-x:auto; margin-top:10px; display:none; }
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <div>
        <h1>EngiRate API Reference</h1>
        <div class="sub">OpenAPI ${OPENAPI_SPEC.openapi} • Version ${OPENAPI_SPEC.info.version} • Double-Submit CSRF required on mutations</div>
      </div>
      <div>
        <a class="btn" href="/api/docs.json" target="_blank" rel="noreferrer">Download OpenAPI JSON</a>
      </div>
    </header>
    <div id="list">
      ${endpoints
        .map(
          (ep, idx) => `
      <div class="endpoint">
        <div class="row">
          <div class="left">
            <span class="badge ${ep.method}">${ep.method}</span>
            <span class="path">${ep.path}</span>
            <span class="tag">${ep.tag}</span>
          </div>
          ${
            ep.method === 'GET' && !ep.path.includes('{') && !ep.path.startsWith('/api/admin')
              ? `<button class="btn btn-ghost" data-try="${ep.path}" data-out="out-${idx}">Try GET</button>`
              : ''
          }
        </div>
        <div class="summary">${ep.summary}</div>
        <pre id="out-${idx}"></pre>
      </div>`
        )
        .join('')}
    </div>
  </div>
  <script>
    document.addEventListener('click', async (e) => {
      const btn = e.target.closest('button[data-try]');
      if (!btn) return;
      const out = document.getElementById(btn.getAttribute('data-out'));
      const url = btn.getAttribute('data-try');
      out.style.display = 'block';
      out.textContent = 'Fetching ' + url + '...';
      try {
        const res = await fetch(url);
        const data = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(data, null, 2).slice(0, 1800);
      } catch (err) {
        out.textContent = 'Error: ' + err.message;
      }
    });
  </script>
</body>
</html>`

  res.type('html').send(html)
})

export default router
