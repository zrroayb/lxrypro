/**
 * Demo on GitHub Pages: node scripts/pages.cjs <owner> <repo> <empty target folder>
 * Pages serves a project under /<repo>/. A copy of the source gets that prefix on every address, is built, and its output goes to the target folder;
 * the site itself stays as it is. Push the target folder to the branch "gh-pages".
 */
const fs = require("fs"), os = require("os"), path = require("path"), { execSync } = require("child_process");
const [owner, repo, target] = process.argv.slice(2), from = path.join(__dirname, "..");
if (!target) throw new Error("node scripts/pages.cjs <owner> <repo> <empty target folder>");
const work = fs.mkdtempSync(path.join(os.tmpdir(), "pages-"));
for (const f of ["app", "components", "content", "lib", "public"]) fs.cpSync(path.join(from, f), path.join(work, f), { recursive: true });
for (const f of fs.readdirSync(from)) if (/\.(ts|mjs|js|json)$/.test(f)) fs.copyFileSync(path.join(from, f), path.join(work, f));
fs.symlinkSync(path.join(from, "node_modules"), path.join(work, "node_modules"));
const root = /(["'`(])\/(?=(?:koleksiyon|insaat|acilis|projects|home|photos|brand|fonts|favicon|share-|\$\{locale\}\/|\$\{site\.defaultLocale\}\/))/g;
let count = 0;
const change = (f, fn) => { const p = path.join(work, f), s = fs.readFileSync(p, "utf8"), n = fn(s); if (n !== s) fs.writeFileSync(p, n); };
for (const d of ["app", "components", "lib"]) for (const f of fs.readdirSync(path.join(work, d), { recursive: true })) if (/\.(tsx?|css)$/.test(f)) change(path.join(d, f), (s) => s.replace(root, (_, a) => (count++, `${a}/${repo}/`)));
change("site.config.ts", (s) => s.replace(root, (_, a) => (count++, `${a}/${repo}/`)).replace(/url: "[^"]*"/, `url: "https://${owner}.github.io"`));
change("next.config.mjs", (s) => s.replace('output: "export",', `output: "export",\n  assetPrefix: "/${repo}",`));
execSync("npx next build", { cwd: work, stdio: "inherit" });
fs.cpSync(path.join(work, "out"), target, { recursive: true, filter: (f) => !/index\.txt$|_headers$/.test(f) });
fs.writeFileSync(path.join(target, ".nojekyll"), "");
fs.rmSync(work, { recursive: true });
console.log(count, "addresses,", `https://${owner}.github.io/${repo}/`);
