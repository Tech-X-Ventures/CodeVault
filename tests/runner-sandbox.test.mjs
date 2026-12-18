import assert from 'node:assert';
import fs from 'node:fs';
import crypto from 'node:crypto';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const script = fs.readFileSync(path.join(root, 'script.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');

// 1. Iframe is sandboxed with scripts only — never same-origin.
assert.ok(script.includes("frame.setAttribute('sandbox','allow-scripts')"), 'sandbox=allow-scripts missing');
assert.ok(!script.includes('allow-same-origin') || script.includes('no allow-same-origin'), 'allow-same-origin must not be granted');
assert.ok(!/sandbox[^)]*allow-same-origin/.test(script.replace('no allow-same-origin','')), 'sandbox grants allow-same-origin');

// 2. Snippet execution (new Function) exists only inside the harness string,
//    never as direct app-origin code.
const m = script.match(/const RUNNER_CODE=("(?:[^"\\]|\\.)*");/);
assert.ok(m, 'RUNNER_CODE not found');
const harness = JSON.parse(m[1]);
const outsideHarness = script.replace(m[0], '');
assert.ok(!outsideHarness.includes('new Function'), 'new Function outside harness');
assert.ok(!/\beval\s*\(/.test(outsideHarness), 'eval outside harness');
assert.ok(harness.includes('new Function'), 'harness should execute snippet');

// 3. CSP hash in index.html matches the exact harness text.
const hash = crypto.createHash('sha256').update(harness).digest('base64');
assert.ok(html.includes(`'sha256-${hash}'`), 'CSP hash does not match harness');

// 4. Service worker cache bumped so old cached script cannot run.
assert.ok(sw.includes("const CACHE='codevault-v7'"), 'SW cache must be codevault-v7');

// 5. Behaviour: simulate the harness in an opaque-origin window where
//    localStorage access throws (real sandboxed iframe behaviour).
function runInHarness(code, { origin = 'null', storageThrows = true } = {}) {
  return new Promise((resolve) => {
    let handler = null;
    const parent = { postMessage: (msg) => resolve(msg) };
    const win = {
      origin, parent,
      addEventListener: (type, fn) => { if (type === 'message') handler = fn; },
      removeEventListener: () => {},
    };
    Object.defineProperty(win, 'localStorage', {
      get() { if (storageThrows) throw new Error('sandboxed'); return { length: 27 }; },
    });
    const ctx = vm.createContext({ window: win, console });
    vm.runInContext(harness, ctx);
    handler({ source: parent, data: { type: 'codevault-run', token: 't', code } });
  });
}

const hello = await runInHarness('console.log("hello test");');
assert.deepEqual(hello.logs, ['hello test']);
assert.equal(hello.error, '');

const probe = await runInHarness('console.log(localStorage.length);');
assert.ok(!probe.logs.includes('27'), 'snippet read app localStorage');
assert.ok(probe.error.length > 0, 'localStorage probe should error, got logs=' + JSON.stringify(probe.logs));

const docProbe = await runInHarness('console.log(document.cookie);');
assert.ok(docProbe.error.length > 0, 'document access should error');

// 6. Fail-closed: if isolation is missing (same origin / storage reachable),
//    the runner must refuse instead of executing.
const notIsolated = await runInHarness('console.log(localStorage.length);', { origin: 'https://tech-x-ventures.github.io', storageThrows: false });
assert.ok(notIsolated.error.includes('Sandbox unavailable'), 'must refuse when not isolated');
assert.deepEqual(notIsolated.logs, []);

const storageReachable = await runInHarness('console.log(1);', { origin: 'null', storageThrows: false });
assert.ok(storageReachable.error.includes('Sandbox unavailable'), 'must refuse when storage reachable');

console.log('runner-sandbox: all tests passed');
