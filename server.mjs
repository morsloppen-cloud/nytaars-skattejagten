import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve, extname, sep } from "node:path";

const root = fileURLToPath(new URL(".", import.meta.url));
const port = Number(process.env.PORT || 4174);
const host = process.env.HOST || "127.0.0.1";
const types = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2",
  ".webmanifest": "application/manifest+json", ".txt": "text/plain; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".md": "text/plain; charset=utf-8",
};

const server = createServer(async (request, response) => {
  try {
    if (!["GET", "HEAD"].includes(request.method)) {
      response.writeHead(405, { Allow: "GET, HEAD" });
      response.end();
      return;
    }
    const url = new URL(request.url, `http://${request.headers.host}`);
    const path = resolve(root, "." + decodeURIComponent(url.pathname));
    if (path !== root.slice(0, -1) && !path.startsWith(root.endsWith(sep) ? root : root + sep)) {
      response.writeHead(403);
      response.end("Adgang afvist");
      return;
    }
    let file = path;
    if ((await stat(file)).isDirectory()) file = resolve(file, "index.html");
    const body = await readFile(file);
    response.writeHead(200, {
      "Content-Type": types[extname(file)] || "application/octet-stream",
      "Cache-Control": "no-cache",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
      "Permissions-Policy": "geolocation=(self)",
    });
    response.end(request.method === "HEAD" ? undefined : body);
  } catch (error) {
    const code = error.code === "ENOENT" || error.code === "ENOTDIR" ? 404 : 400;
    response.writeHead(code);
    response.end(code === 404 ? "Filen blev ikke fundet" : "Ugyldig forespørgsel");
    if (code !== 404) console.error(error.message);
  }
});
server.on("error", (error) => { console.error(`Appen kunne ikke startes: ${error.message}`); process.exitCode = 1; });
server.listen(port, host, () => {
  console.log(`Nytårsjagten 2026: http://${host}:${port}`);
  console.log("Lad dette vindue være åbent. Stop med Ctrl+C.");
});
