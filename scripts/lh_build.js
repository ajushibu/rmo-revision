// Build the LearnHarness bridge plugin: lh/rmo-bridge/src -> lh/rmo-bridge/dist, then lh/rmo-bridge.zip.
// The backend's scheduler is copied from app.js here, so LearnHarness ratings move cards exactly as the app does.
// Run from the repo root after changing app.js's scheduler or the plugin:  node scripts/lh_build.js
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..'), SRC = path.join(ROOT, 'lh/rmo-bridge/src'), DIST = path.join(ROOT, 'lh/rmo-bridge/dist');
const VERSION = '1.0.0';

const app = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8').split('\n');
function line(re) { const l = app.find(x => re.test(x)); if (!l) throw new Error('Not found in app.js: ' + re); return l.trim(); }
const helpers = [
  'var INT = ' + line(/^\s*var INT = \[/).match(/var INT = (\[[^\]]*\])/)[1] + ';',
  line(/^\s*function pad\(/), line(/^\s*function iso\(/), line(/^\s*function parse\(/),
  line(/^\s*function today\(/), line(/^\s*function addDays\(/), line(/^\s*function diff\(/),
];
const a = app.findIndex(x => /^\s*var SR = \{/.test(x)), b = app.findIndex(x => /^\s*function srSpan\(/.test(x));
if (a < 0 || b < 0) throw new Error('Scheduler block not found in app.js');
let e = b; while (e < app.length && !/^  \}\s*$/.test(app[e])) e++;   // end of srSpan
const block = app.slice(a, e + 1).map(x => x.replace(/^  /, '')).join('\n');
const sr = helpers.join('\n') + '\n' + block;

const backend = fs.readFileSync(path.join(SRC, 'backend.cjs'), 'utf8');
if (!backend.includes('/*@SR@*/')) throw new Error('Marker missing in backend.cjs');
fs.rmSync(DIST, { recursive: true, force: true }); fs.mkdirSync(DIST, { recursive: true });
fs.writeFileSync(path.join(DIST, 'backend.cjs'), backend.replace('/*@SR@*/', sr));
fs.copyFileSync(path.join(SRC, 'main.js'), path.join(DIST, 'main.js'));
fs.copyFileSync(path.join(SRC, 'styles.css'), path.join(DIST, 'styles.css'));
fs.writeFileSync(path.join(DIST, 'manifest.json'), JSON.stringify({
  apiVersion: 1, id: 'rmo-bridge', name: 'RMO Revision', version: VERSION, minAppVersion: '0.8.0', author: 'RMO Revision',
  description: 'Teach and quiz your RMO Revision topics as a connected picture; ratings go into your RMO schedule.',
  main: 'main.js', backend: 'backend.cjs', styles: 'styles.css' }, null, '\t') + '\n');

// zip as rmo-bridge/dist/... (the folder you copy into LearnHarness's plugins directory)
const zip = path.join(ROOT, 'lh/rmo-bridge.zip'), tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'rmob-'));
fs.mkdirSync(path.join(tmp, 'rmo-bridge'));
fs.cpSync(DIST, path.join(tmp, 'rmo-bridge/dist'), { recursive: true });
fs.rmSync(zip, { force: true });
execFileSync('zip', ['-qrX', zip, 'rmo-bridge'], { cwd: tmp });
fs.rmSync(tmp, { recursive: true, force: true });
console.log('Built rmo-bridge ' + VERSION + ' (scheduler: ' + sr.split('\n').length + ' lines from app.js)');
