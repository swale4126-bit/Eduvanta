const { getDefaultConfig } = require('expo/metro-config');
const http = require('http');

const config = getDefaultConfig(__dirname);

// Reuse pooled keep-alive sockets to backend :5000 so fast PDF range chunks stay reliable
const backendAgent = new http.Agent({
  keepAlive: true,
  maxSockets: 32,
  keepAliveMsecs: 15000,
});

config.server = {
  ...config.server,
  enhanceMiddleware: (metroMiddleware) => {
    return (req, res, next) => {
      if (req.url && req.url.startsWith('/api')) {
        const cleanHeaders = { ...req.headers };
        delete cleanHeaders.connection;
        delete cleanHeaders['keep-alive'];
        delete cleanHeaders['transfer-encoding'];
        cleanHeaders.host = '127.0.0.1:5000';

        let settled = false;
        const cleanup = () => {
          if (settled) return;
          settled = true;
          if (!proxyReq.destroyed) proxyReq.destroy();
        };

        const proxyReq = http.request(
          {
            hostname: '127.0.0.1',
            port: 5000,
            path: req.url,
            method: req.method,
            headers: cleanHeaders,
            agent: backendAgent,
          },
          (proxyRes) => {
            proxyRes.on('error', () => {
              if (!settled && !res.writableEnded) {
                settled = true;
                res.destroy();
              }
            });

            if (settled || res.destroyed || res.writableEnded) {
              proxyRes.destroy();
              return;
            }

            if (!res.headersSent) {
              res.writeHead(proxyRes.statusCode || 200, proxyRes.headers);
            }
            proxyRes.pipe(res);
          }
        );

        proxyReq.setTimeout(30000, () => {
          if (!settled && !res.headersSent && !res.writableEnded) {
            settled = true;
            res.writeHead(504, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Backend request timed out' }));
          }
          if (!proxyReq.destroyed) proxyReq.destroy();
        });

        req.on('aborted', cleanup);
        req.on('close', () => {
          if (!req.complete) cleanup();
        });
        req.on('error', cleanup);
        res.on('error', cleanup);
        res.on('close', () => {
          if (!res.writableEnded) {
            cleanup();
          }
        });

        proxyReq.on('error', (err) => {
          if (settled || res.destroyed || res.writableEnded) return;
          settled = true;
          console.error('[Metro Proxy Error]', err.message);
          if (!res.headersSent && !res.writableEnded) {
            res.writeHead(502, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Backend unreachable', details: err.message }));
          }
        });

        req.pipe(proxyReq);
        return;
      }
      return metroMiddleware(req, res, next);
    };
  },
};

module.exports = config;
