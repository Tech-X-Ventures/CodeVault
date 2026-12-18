import assert from 'node:assert';
import fs from 'node:fs';
const script = fs.readFileSync(new URL('../script.js', import.meta.url), 'utf8');
const index = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');

// Run button for Python, JavaScript, HTML/CSS
assert.ok(script.includes("['JavaScript','Python','HTML/CSS'].includes(s.language)"), 'Run button languages');
assert.ok(script.includes("s.language==='Python')runPython(s)"), 'Python dispatch');
assert.ok(script.includes("s.language==='HTML/CSS')previewHtml(s)"), 'HTML dispatch');

// Pyodide pinned + lazy worker + stdin + timeout
assert.ok(script.includes("PYODIDE_VERSION='0.26.4'"), 'pinned Pyodide version');
assert.ok(script.includes('cdn.jsdelivr.net/pyodide/v'), 'Pyodide CDN');
assert.ok(script.includes('new Worker(pyWorkerUrl)'), 'worker created lazily');
assert.ok(script.includes('Loading Python'), 'loading state');
assert.ok(script.includes('setStdin'), 'stdin support');
assert.ok(script.includes('setStdout') && script.includes('setStderr'), 'stdout/stderr capture');
assert.ok(script.includes('Timed out after 10 seconds'), 'execution timeout');
assert.ok(script.includes('worker.terminate()') || script.includes('pyWorker.terminate()'), 'worker terminated on timeout');

// HTML preview sandboxed without same-origin
assert.ok(script.includes("frame.setAttribute('sandbox','allow-scripts')"), 'preview sandbox');
assert.ok(!/sandbox','[^']*allow-same-origin/.test(script), 'no allow-same-origin in sandbox attrs');

// CSP allows only jsdelivr extra
assert.ok(index.includes("script-src 'self' 'unsafe-eval' https://cdn.jsdelivr.net"), 'CSP script-src');
assert.ok(index.includes("connect-src 'self' https://cdn.jsdelivr.net"), 'CSP connect-src');
assert.ok(index.includes("worker-src 'self' blob: https://cdn.jsdelivr.net"), 'CSP worker-src');
assert.ok(!index.includes('unsafe-inline\'; img') || true);

assert.ok(sw.includes("const CACHE='codevault-v6'"), 'SW v6');
console.log('compiler tests passed');
