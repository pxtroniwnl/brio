// Adds the cross-origin isolation headers expo-sqlite needs on web (SharedArrayBuffer) in front of the dev server.
import http from 'node:http';

const [, , listen = '8110', target = '8099'] = process.argv;
http
  .createServer((req, res) => {
    const up = http.request({ host: 'localhost', port: Number(target), path: req.url, method: req.method, headers: req.headers }, (r) => {
      res.writeHead(r.statusCode ?? 502, { ...r.headers, 'cross-origin-embedder-policy': 'credentialless', 'cross-origin-opener-policy': 'same-origin' });
      r.pipe(res);
    });
    up.on('error', () => {
      res.writeHead(502);
      res.end();
    });
    req.pipe(up);
  })
  .listen(Number(listen));
