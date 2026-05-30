/**
 * 滴答清单·极简版 — 生产服务器
 * 同时承载前端静态文件 + 网易云 API 代理
 * 
 * 启动: node server.mjs
 * 访问: http://localhost:5173
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = parseInt(process.env.PORT || '5173', 10);
const HOST = process.env.HOST || '0.0.0.0';
const DIST = path.join(__dirname, 'dist');
const API_UPSTREAM = 'http://localhost:3000';

const MIME = {
  '.html': 'text/html;charset=utf-8',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};

async function proxyNetease(req, res) {
  const targetPath = req.url.replace(/^\/api\/netease/, '');
  const targetUrl = `${API_UPSTREAM}${targetPath}`;

  try {
    const apiRes = await fetch(targetUrl, {
      method: req.method,
      headers: {
        'Referer': 'https://music.163.com',
        'User-Agent': 'Mozilla/5.0',
      },
    });
    const data = await apiRes.text();
    res.writeHead(apiRes.status, {
      'Content-Type': 'application/json;charset=utf-8',
      'Access-Control-Allow-Origin': '*',
    });
    res.end(data);
  } catch (err) {
    res.writeHead(502);
    res.end(JSON.stringify({ code: -1, message: 'API proxy failed: ' + err.message }));
  }
}

function serveStatic(req, res) {
  let filePath = path.join(DIST, req.url === '/' ? 'index.html' : req.url);

  // SPA fallback: if file doesn't exist, serve index.html
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(DIST, 'index.html');
  }

  const ext = path.extname(filePath);
  const contentType = MIME[ext] || 'application/octet-stream';

  try {
    const content = fs.readFileSync(filePath);
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(content);
  } catch {
    res.writeHead(404);
    res.end('Not Found');
  }
}

const server = http.createServer((req, res) => {
  if (req.url.startsWith('/api/netease')) {
    proxyNetease(req, res);
  } else {
    serveStatic(req, res);
  }
});

console.log(`🍅 滴答清单·极简版 生产服务器`);
console.log(`📂 静态文件: ${DIST}`);
console.log(`🎵 API 代理: ${API_UPSTREAM}`);
console.log(`━━━━━━━━━━━━━━━━━━━━━━━`);
console.log(`🌐 地址: http://${HOST}:${PORT}/`);
console.log(`━━━━━━━━━━━━━━━━━━━━━━━`);

server.listen(PORT, HOST);

// Graceful shutdown
process.on('SIGINT', () => { console.log('\n👋 服务器关闭'); process.exit(); });
process.on('SIGTERM', () => { console.log('\n👋 服务器关闭'); process.exit(); });
