// Small static server for out/, used by the scripts here. Usage: node scripts/serve.cjs [port]
const http = require("node:http"), fs = require("node:fs"), path = require("node:path"), zlib = require("node:zlib");
const OUT = path.resolve(__dirname, "../out");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".json": "application/json", ".woff2": "font/woff2", ".txt": "text/plain", ".xml": "application/xml" };
exports.serve = (port = 0) =>
  new Promise((ok) => {
    const s = http.createServer((req, res) => {
      let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
      if (p.endsWith("/")) p += "index.html";
      const file = path.join(OUT, p);
      if (!file.startsWith(OUT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) return res.writeHead(404).end();
      const type = TYPES[path.extname(file)] || "application/octet-stream", zip = /text|json|xml|svg/.test(type);
      res.writeHead(200, { "Content-Type": type, "Cache-Control": "max-age=3600", ...(zip ? { "Content-Encoding": "gzip" } : {}) });
      const body = fs.createReadStream(file);
      (zip ? body.pipe(zlib.createGzip()) : body).pipe(res);
    });
    s.listen(port, "127.0.0.1", () => ok({ url: `http://127.0.0.1:${s.address().port}`, close: () => s.close() }));
  });
if (require.main === module) exports.serve(Number(process.argv[2]) || 4173).then((s) => console.log(s.url));
