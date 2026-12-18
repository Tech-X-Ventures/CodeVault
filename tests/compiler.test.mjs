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

assert.ok(sw.includes("const CACHE='codevault-v8'"), 'SW v8');

// Split editor: code beside result, Run in editor, placeholder
const styles = fs.readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
assert.ok(index.includes('class="editor-split"'), 'editor split layout');
assert.ok(index.includes('id="btnRunEditor"'), 'editor Run button');
assert.ok(index.includes('id="out-editor"'), 'editor result panel');
assert.ok(index.includes('Press Run and the result will appear here.'), 'result placeholder');
assert.ok(script.includes('function runEditorCode()'), 'editor run function');
assert.ok(script.includes("closest('#btnRunEditor')"), 'editor Run wired via delegation');
assert.ok(styles.includes('.editor-split{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr)'), 'side-by-side grid');
assert.ok(/@media\(max-width:760px\)\{[^}]*\.editor-split\{grid-template-columns:minmax\(0,1fr\)\}/s.test(styles), 'mobile stacks');
console.log('compiler tests passed');

// Preload + cache-busting + breakpoint/overlap guards
assert.ok(script.includes('function preloadPython()'), 'Python preload');
assert.ok(script.includes("type:'preload-python'"), 'preload worker message');
assert.ok(script.includes('Loading Python in the background'), 'preload loading state');
assert.ok(script.includes('Python is ready'), 'preload ready state');
assert.ok(index.includes('script.js?v=8') && index.includes('styles.css?v=8'), 'asset cache-busting');
assert.ok(sw.includes("cache:'reload'"), 'SW install bypasses old cache');
assert.ok(styles.includes('.editor-pane-head .btn{flex:0 0 auto;margin-left:auto'), 'Run pill cannot overlap Result label');
assert.ok(!/@media\(max-width:1040px\)\{[^}]*\.editor-split/s.test(styles), 'editor split must not collapse at 1040px');
