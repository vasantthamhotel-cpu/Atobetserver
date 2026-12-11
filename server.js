/**
 * FX WinGo Auto • server.js
 * Node 18+ Backend & CORS Relay Server (Zero External Dependencies)
 */

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { signWebApi, signLottery } = require('./signature.js');
const { WEBAPI_BASE, ORIGIN_SITE } = require('./auth.js');
const { LOTTERY_BASE, DRAW_BASE } = require('./wingo.js');

const PORT = Number(process.env.PORT || 3000);

function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-App-Type, Ar-Origin');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Expose-Headers', 'Authorization');
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) return resolve({});
      try { resolve(JSON.parse(raw)); } catch (err) { reject(err); }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  setCors(res);
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }

  const reqUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const pathname = reqUrl.pathname;

  if (req.method === 'GET' && (pathname === '/' || pathname === '/index.html')) {
    const htmlPath = path.join(__dirname, 'index.html');
    if (fs.existsSync(htmlPath)) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(fs.readFileSync(htmlPath));
    }
  }

  if (pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ ok: true, app: 'FX WinGo Auto', time: new Date().toISOString() }));
  }

  try {
    if (pathname.startsWith('/api/webapi/')) {
      const input = req.method === 'POST' ? await readJson(req) : {};
      const body = input.signature ? input : signWebApi(input);
      const headers = {
        'Content-Type': 'application/json;charset=UTF-8',
        'Accept': 'application/json, text/plain, */*',
        'X-App-Type': 'H5',
        'Ar-Origin': ORIGIN_SITE,
        'Origin': ORIGIN_SITE,
        'Referer': `${ORIGIN_SITE}/`
      };
      if (req.headers.authorization) headers['Authorization'] = req.headers.authorization;

      const upstream = await fetch(`${WEBAPI_BASE}${pathname}${reqUrl.search}`, {
        method: req.method,
        headers,
        body: req.method === 'POST' ? JSON.stringify(body) : undefined
      });
      const text = await upstream.text();
      res.writeHead(upstream.status, { 'Content-Type': upstream.headers.get('content-type') || 'application/json' });
      return res.end(text);
    }

    if (pathname.startsWith('/api/Lottery/') || pathname.startsWith('/api/Energy/')) {
      const headers = {
        'Accept': 'application/json, text/plain, */*',
        'Origin': 'https://h5.ar-lottery01.com',
        'Referer': 'https://h5.ar-lottery01.com/'
      };
      if (req.headers.authorization) headers['Authorization'] = req.headers.authorization;

      let targetUrl = `${LOTTERY_BASE}${pathname}${reqUrl.search}`;
      let bodyStr;

      if (req.method === 'POST') {
        headers['Content-Type'] = 'application/json';
        const input = await readJson(req);
        bodyStr = JSON.stringify(input.signature ? input : signLottery(input));
      } else if (!reqUrl.searchParams.has('signature')) {
        const raw = {};
        for (const [k, v] of reqUrl.searchParams.entries()) {
          raw[k] = ['pageNo', 'pageSize', 'random'].includes(k) && /^\d+$/.test(v) ? Number(v) : v;
        }
        targetUrl = `${LOTTERY_BASE}${pathname}?${new URLSearchParams(signLottery(raw)).toString()}`;
      }

      const upstream = await fetch(targetUrl, { method: req.method, headers, body: bodyStr });
      const newAuth = upstream.headers.get('authorization');
      if (newAuth) res.setHeader('Authorization', newAuth);
      const text = await upstream.text();
      res.writeHead(upstream.status, { 'Content-Type': upstream.headers.get('content-type') || 'application/json' });
      return res.end(text);
    }

    if (pathname.startsWith('/draw/')) {
      const upstream = await fetch(`${DRAW_BASE}${pathname.replace(/^\/draw/, '')}${reqUrl.search}`);
      const text = await upstream.text();
      res.writeHead(upstream.status, { 'Content-Type': upstream.headers.get('content-type') || 'application/json' });
      return res.end(text);
    }

    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not found', pathname }));
  } catch (err) {
    res.writeHead(502, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: err.message }));
  }
});

server.listen(PORT, () => {
  console.log(`FX WinGo Auto Server running on http://localhost:${PORT}`);
});
