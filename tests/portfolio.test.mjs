import test from 'node:test';
import assert from 'node:assert/strict';
import net from 'node:net';
import { spawn } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const TEST_PORT = 3891;
const BASE = `http://127.0.0.1:${TEST_PORT}`;

function startTestServer() {
  return new Promise((resolveStart, rejectStart) => {
    const proc = spawn(process.execPath, ['scripts/local-server.js'], {
      cwd: rootDir,
      env: { ...process.env, PORT: String(TEST_PORT), HOST: '127.0.0.1' },
      stdio: ['ignore', 'pipe', 'pipe']
    });
    const timer = setTimeout(() => {
      proc.kill();
      rejectStart(new Error('Server startup timeout'));
    }, 5000);
    proc.stdout.on('data', chunk => {
      if (chunk.toString().includes('Server running')) {
        clearTimeout(timer);
        resolveStart(proc);
      }
    });
    proc.stderr.on('data', chunk => {
      clearTimeout(timer);
      rejectStart(new Error(chunk.toString()));
    });
  });
}

function rawHttpGet(port, rawTarget) {
  return new Promise((res, rej) => {
    const sock = net.createConnection({ port, host: '127.0.0.1' }, () => {
      sock.write(`GET ${rawTarget} HTTP/1.1\r\nHost: 127.0.0.1:${port}\r\nConnection: close\r\n\r\n`);
    });
    let data = '';
    sock.on('data', chunk => { data += chunk.toString(); });
    sock.on('end', () => res(data));
    sock.on('error', rej);
  });
}

test('local-server serves portfolio assets and blocks traversal/dotfiles/malformed URLs', async () => {
  const server = await startTestServer();
  try {
    const home = await fetch(`${BASE}/`);
    assert.equal(home.status, 200);
    assert.match(home.headers.get('content-type') || '', /text\/html/);

    const pdf = await fetch(`${BASE}/assets/Deepak-Sharma-Resume.pdf`);
    assert.equal(pdf.status, 200);
    assert.equal(pdf.headers.get('content-type'), 'application/pdf');

    const webp = await fetch(`${BASE}/assets/images/portrait/portrait.webp`);
    assert.equal(webp.status, 200);
    assert.equal(webp.headers.get('content-type'), 'image/webp');

    const missing = await fetch(`${BASE}/does-not-exist.html`);
    assert.equal(missing.status, 404);

    const dotfile = await fetch(`${BASE}/.git/HEAD`);
    assert.equal(dotfile.status, 403);

    const malformed = await rawHttpGet(TEST_PORT, '/%');
    assert.match(malformed, /^HTTP\/1\.1 400 Bad Request/);

    const traversal = await rawHttpGet(TEST_PORT, '/..%2f..%2fetc%2fpasswd');
    assert.match(traversal, /^HTTP\/1\.1 403 Forbidden/);

    const winTraversal = await rawHttpGet(TEST_PORT, '/..%5c..%5csecret.txt');
    assert.match(winTraversal, /^HTTP\/1\.1 403 Forbidden/);
  } finally {
    server.kill();
  }
});

test('security and routing integrity checks pass across static sources', () => {
  const indexHtml = readFileSync(resolve(rootDir, 'index.html'), 'utf8');
  const terminalJs = readFileSync(resolve(rootDir, 'assets/js/terminal.js'), 'utf8');
  const appJs = readFileSync(resolve(rootDir, 'assets/js/app.js'), 'utf8');

  // CDN script must include SRI + crossorigin
  const lenisMatch = indexHtml.match(/<script[^>]*lenis@[^>]*>/);
  assert.ok(lenisMatch, 'Expected Lenis CDN script tag');
  assert.match(lenisMatch[0], /integrity="sha384-/);
  assert.match(lenisMatch[0], /crossorigin="anonymous"/);

  // Styles bundle exists and references generated output
  assert.ok(existsSync(resolve(rootDir, 'assets/css/styles.min.css')));

  // Terminal must not interpolate rawCmd into innerHTML
  assert.doesNotMatch(terminalJs, /innerHTML\s*=[^;\n]*\$\{rawCmd\}/);

  // Router must preserve bare in-page fragment anchors (#main-content, #about-narrative)
  assert.match(appJs, /!rawHash\.startsWith\('#\/'\)/);
});
