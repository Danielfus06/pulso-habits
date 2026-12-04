const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../web');
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
http.createServer((req,res) => {
  if (req.url === '/pulso-health') { res.setHeader('Content-Type','application/json'); res.end(JSON.stringify({app:'pulso-preview',root:path.resolve(__dirname,'..')})); return; }
  let name; try { name = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); } catch { res.writeHead(400).end(); return; }
  const file = path.resolve(root, '.' + (name === '/' ? '/index.html' : name));
  if (!file.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
  fs.readFile(file, (err, data) => { if (err) { res.writeHead(404).end('No encontrado'); return; } res.setHeader('Cache-Control','no-store'); res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream'); res.end(data); });
}).listen(4173, '127.0.0.1', () => console.log('Pulso: http://127.0.0.1:4173'));
