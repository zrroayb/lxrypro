// Small static server for out/, used by the scripts here. Usage: node scripts/serve.cjs [port]
const http = require("node:http"), fs = require("node:fs"), path = require("node:path"), zlib = require("node:zlib");
const OUT = path.resolve(__dirname, "../out");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".json": "application/json", ".woff2": "font/woff2", ".txt": "text/plain", ".xml": "application/xml", ".mp4": "video/mp4" };
// the rules of out/_headers, as the real host applies them
const rules = () => { const list = []; for (const l of (fs.existsSync(path.join(OUT, "_headers")) ? fs.readFileSync(path.join(OUT, "_headers"), "utf8") : "").split("\n")) if (/^\//.test(l)) list.push([l.trim().replace(/\*$/, ""), {}]); else if (l.includes(":")) { const i = l.indexOf(":"); list.at(-1)[1][l.slice(0, i).trim()] = l.slice(i + 1).trim(); } return list; };
exports.serve = (port = 0) =>
  new Promise((ok) => {
    const all = rules();
    const s = http.createServer((req, res) => {
      let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
      if (p.endsWith("/")) p += "index.html";
      const file = path.join(OUT, p);
      if (!file.startsWith(OUT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { const page = path.join(OUT, "404.html"); return res.writeHead(404, { "Content-Type": TYPES[".html"] }).end(fs.existsSync(page) ? fs.readFileSync(page) : ""); }
      const type = TYPES[path.extname(file)] || "application/octet-stream", zip = /text|json|xml|svg/.test(type);
      res.writeHead(200, { "Content-Type": type, "Cache-Control": "max-age=3600", ...Object.assign({}, ...all.filter(([a]) => p.startsWith(a)).map(([, h]) => h)), ...(zip ? { "Content-Encoding": "gzip" } : {}) });
      const body = fs.createReadStream(file);
      (zip ? body.pipe(zlib.createGzip()) : body).pipe(res);
    });
    s.listen(port, "127.0.0.1", () => ok({ url: `http://127.0.0.1:${s.address().port}`, close: () => s.close() }));
  });
if (require.main === module) exports.serve(Number(process.argv[2]) || 4173).then((s) => console.log(s.url));
