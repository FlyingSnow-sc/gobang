const http = require('http');
const path = require('path');
const fs = require('fs');
const handler = require('serve-handler');

const DEFAULT_PORT = 3000;

function dirExists(p) {
  try { return fs.statSync(p).isDirectory(); } catch (_) { return false; }
}

function resolveStaticDir() {
  const candidates = [
    path.join(path.dirname(process.execPath), 'build'),
    path.join(process.cwd(), 'build'),
    path.join(__dirname, 'build'),
    path.join(path.dirname(process.argv[1] || ''), 'build'),
    path.join(path.sep, 'snapshot', path.basename(process.cwd()) || 'project', 'build'),
    path.join(path.sep, 'snapshot', 'build'),
  ];
  for (const p of candidates) {
    if (dirExists(p)) return p;
  }
  return path.join(__dirname, 'build');
}

const port = Number(process.env.PORT) || DEFAULT_PORT;
const publicDir = resolveStaticDir();

const server = http.createServer((req, res) => {
  return handler(req, res, {
    public: publicDir,
    cleanUrls: true,
    rewrites: [{ source: '**', destination: '/index.html' }],
  });
});

function openBrowser(url) {
  const { platform } = process;
  const { exec } = require('child_process');
  let cmd;
  if (platform === 'darwin') cmd = `open ${url}`;
  else if (platform === 'win32') cmd = `start "" "${url}"`;
  else cmd = `xdg-open ${url} 2>/dev/null || echo "Please open browser at: ${url}"`;
  try { exec(cmd, () => {}); } catch (_) {}
}

server.listen(port, '0.0.0.0', () => {
  const url = `http://localhost:${port}`;
  const lines = [
    '',
    '========================================',
    '  Gobang v3 已启动',
    `  本地访问: ${url}`,
    `  静态目录: ${publicDir}`,
    '========================================',
    '',
  ];
  const msg = lines.join('\n');
  try { console.log(msg); } catch (_) { process.stdout.write(msg + '\n'); }
  if (!process.env.NO_BROWSER) openBrowser(url);
});
