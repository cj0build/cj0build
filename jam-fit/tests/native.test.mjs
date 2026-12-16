import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const java=readFileSync('android/src/com/jamtech/fit/MainActivity.java','utf8');
test('native shell has no JavaScript bridge or arbitrary file access',()=>{assert.ok(!java.includes('addJavascriptInterface'));assert.ok(java.includes('setAllowFileAccess(false)'));assert.ok(java.includes('setAllowContentAccess(false)'));assert.ok(java.includes('MIXED_CONTENT_NEVER_ALLOW'));});
test('no secrets in deploy blueprint',()=>{const y=readFileSync('render.yaml','utf8');assert.ok(y.includes('runtime: static'));assert.ok(!/apiKey|password|secret/i.test(y));});

test('storage errors have a persistent visible warning', () => {
  const app = readFileSync('public/app.mjs', 'utf8');
  assert.match(app, /data-storage-warning/);
  assert.match(app, /storageUnavailable=true/);
});

test('SDK-only Java build avoids LambdaMetafactory dependency', () => {
  assert.ok(!java.includes('->'), 'Use explicit listeners for compilation against Android boot stubs');
  assert.ok(java.includes('new android.view.View.OnApplyWindowInsetsListener()'));
});

test('Arabic progress fractions preserve numerical order', () => {
  const html = readFileSync('public/index.html', 'utf8');
  assert.match(html, /\.ring-text strong[^}]*direction:ltr[^}]*unicode-bidi:isolate/);
});
