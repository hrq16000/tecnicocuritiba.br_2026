#!/usr/bin/env node
// Preview local do build TanStack/Nitro, incluindo assets e respostas SSR.
import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { createGzip, gzip } from "node:zlib";
import { promisify } from "node:util";

const MIME = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json", ".xml": "application/xml", ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml", ".webp": "image/webp", ".avif": "image/avif",
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
  ".ico": "image/x-icon", ".pdf": "application/pdf", ".woff": "font/woff", ".woff2": "font/woff2",
};

const gzipAsync = promisify(gzip);
const compressible = (type) => /^(text\/|application\/(?:json|xml|javascript)|image\/svg\+xml)/i.test(type);

// Cloudflare entrega texto compactado quando o agente anuncia suporte.
// O preview reproduz a negociação HTTP para todos os assets, não só para LH.
function acceptsGzip(header) {
  const values = new Map();
  for (const item of String(header ?? "").split(",")) {
    const [encoding, ...params] = item.trim().toLowerCase().split(";");
    const quality = params.find((p) => /^\s*q\s*=/.test(p));
    const q = quality === undefined ? 1 : Number(quality.split("=")[1]);
    values.set(encoding, Number.isFinite(q) && q > 0 && q <= 1 ? q : 0);
  }
  return (values.get("gzip") ?? values.get("*") ?? 0) > 0;
}

export async function createBuiltPreview({ distDir = "dist", handler } = {}) {
  const dist = path.resolve(distDir);
  const client = path.join(dist, "client");
  handler ??= (await import(pathToFileURL(path.join(dist, "server/index.mjs")).href)).default;
  if (typeof handler?.fetch !== "function") throw new Error("Build sem handler.fetch; rode npm run build.");

  return http.createServer(async (req, res) => {
    try {
      const forwarded = String(req.headers["x-forwarded-proto"] || "").split(",")[0].trim();
      const protocol = forwarded === "https" ? "https" : "http";
      const url = new URL(req.url || "/", `${protocol}://${req.headers.host || "localhost"}`);
      const pathname = decodeURIComponent(url.pathname);
      const asset = path.resolve(client, "." + pathname);
      const relative = path.relative(client, asset);
      if (relative === ".." || relative.startsWith(".." + path.sep) || path.isAbsolute(relative)) {
        res.writeHead(403).end();
        return;
      }
      if (req.method === "GET" || req.method === "HEAD") {
        // Só arquivos reais. Não usar shell SPA para mascarar 404/redirects SSR.
        for (const file of [asset, path.join(asset, "index.html")]) {
          try {
            if (!(await stat(file)).isFile()) continue;
            const body = await readFile(file);
            const type = MIME[path.extname(file)] || "application/octet-stream";
            const headers = { "Content-Type": type };
            let payload = body;
            if (body.length >= 1024 && compressible(type)) {
              headers.Vary = "Accept-Encoding";
              if (acceptsGzip(req.headers["accept-encoding"])) {
                const compressed = await gzipAsync(body);
                if (compressed.length < body.length) {
                  payload = compressed;
                  headers["Content-Encoding"] = "gzip";
                }
              }
            }
            headers["Content-Length"] = payload.length;
            res.writeHead(200, headers);
            res.end(req.method === "HEAD" ? undefined : payload);
            return;
          } catch (error) {
            if (!["ENOENT", "ENOTDIR"].includes(error.code)) throw error;
          }
        }
      }
      const chunks = [];
      if (req.method !== "GET" && req.method !== "HEAD") for await (const chunk of req) chunks.push(chunk);
      const request = new Request(url, {
        method: req.method, headers: req.headers,
        ...(chunks.length ? { body: Buffer.concat(chunks) } : {}),
      });
      const response = await handler.fetch(request, {}, { waitUntil(p) { Promise.resolve(p).catch(() => {}); } });
      res.statusCode = response.status;
      // A borda de produção também compacta documentos HTML SSR. Preserve o stream,
      // cookies, status e cabeçalhos; não recompacte nem transforme range/no-transform.
      const html = /^text\/html(?:;|$)/i.test(response.headers.get("content-type") || "");
      const vary = response.headers.get("vary") || "";
      const canCompress = html && response.status === 200
        && (req.method === "GET" || req.method === "HEAD")
        && !req.headers.range && !response.headers.has("content-range")
        && !response.headers.has("content-encoding")
        && !/(?:^|,)\s*no-transform\b/i.test(response.headers.get("cache-control") || "");
      const compress = canCompress && acceptsGzip(req.headers["accept-encoding"]);
      for (const [name, value] of response.headers) {
        if (name === "set-cookie" || (compress && (name === "content-length" || name === "etag"))) continue;
        res.setHeader(name, value);
      }
      if (canCompress && !vary.split(",").some((v) => ["*", "accept-encoding"].includes(v.trim().toLowerCase()))) {
        res.setHeader("Vary", vary ? `${vary}, Accept-Encoding` : "Accept-Encoding");
      }
      if (compress) res.setHeader("Content-Encoding", "gzip");
      const cookies = response.headers.getSetCookie();
      if (cookies.length) res.setHeader("set-cookie", cookies);
      if (req.method === "HEAD" || !response.body) res.end();
      else if (compress) await pipeline(Readable.fromWeb(response.body), createGzip(), res);
      else await pipeline(Readable.fromWeb(response.body), res);
    } catch (error) {
      console.error("[preview-built]", error.message);
      if (!res.headersSent) res.writeHead(error instanceof URIError ? 400 : 500);
      res.end();
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const { values } = parseArgs({
    options: { port: { type: "string", default: "8080" }, host: { type: "string", default: "127.0.0.1" },
      dist: { type: "string", default: "dist" }, strictPort: { type: "boolean" } },
  });
  const port = Number(values.port);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Porta inválida.");
  const server = await createBuiltPreview({ distDir: values.dist });
  server.listen(port, values.host, () => console.log(`[preview-built] http://${values.host}:${port}`));
}

