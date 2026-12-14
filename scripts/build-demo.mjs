// Builds the online demo (used by Vercel): the same screens, with WonderEngine
// running inside the visitor's browser instead of on the building's server.
//   node scripts/build-demo.mjs   ->   dist/

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const from = (p) => path.join(ROOT, p);
const to = (p) => path.join(DIST, p);

fs.rmSync(DIST, { recursive: true, force: true });
fs.cpSync(from('public'), DIST, { recursive: true });
fs.cpSync(from('content'), to('content'), { recursive: true });
fs.cpSync(from('media'), to('media'), { recursive: true });
fs.mkdirSync(to('engine'));
for (const f of ['engine.js', 'api.js']) fs.copyFileSync(from(`server/${f}`), to(`engine/${f}`));

const common = fs.readFileSync(to('common.js'), 'utf8');
if (!common.includes('const DEMO = false;')) throw new Error('Could not find the DEMO switch in common.js');
fs.writeFileSync(to('common.js'), common.replace('const DEMO = false;', 'const DEMO = true;'));

console.log('Online demo built in dist/');
