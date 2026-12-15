// Runs after `astro build` (see the "build" script in package.json).
//
// @astrojs/vercel (staticHeaders) adds each prerendered page's CSP, with its
// script hashes, as a route keyed by that page's exact path. Unknown URLs fall
// through to the catch-all route that serves /404.html with status 404, which
// has no CSP of its own. This copies the /404 page's CSP onto that catch-all so
// no HTML response goes out without one.

import fs from 'node:fs';
import path from 'node:path';

const configPath = path.join(process.cwd(), '.vercel', 'output', 'config.json');
const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
const routes = config.routes ?? [];

const notFoundCsp = routes.find((r) => r.src === '/404' && r.headers)?.headers?.[
  'content-security-policy'
];
const catchAll = routes.find((r) => r.dest === '/404.html' && r.status === 404);

if (!notFoundCsp || !catchAll) {
  console.error('[vercel-postbuild] 404 CSP or catch-all route not found in config.json');
  process.exit(1);
}

catchAll.headers = { ...catchAll.headers, 'content-security-policy': notFoundCsp };
fs.writeFileSync(configPath, `${JSON.stringify(config, null, '\t')}\n`);
console.warn('[vercel-postbuild] CSP added to the 404 catch-all route');
